import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { X, Monitor, Tablet, Smartphone, RotateCw, Download, Bookmark, Shuffle, ArrowUp, ChevronLeft, ChevronRight, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PreviewFrame } from "./preview-frame";
import { CodeView } from "./code-view";
import { InterfaceSkeleton, skeletonKind } from "./skeletons";
import { DEVICE_SIZES, STAGES, outputType, type Device } from "@/lib/output-types";
import { projectQuery, type Design, type Version } from "@/lib/project-data";
import { useRunnerStages } from "@/lib/runner";
import { createVariation, patchDesign, refineDesign, regenerateDesign, retryDesign } from "@/lib/actions";
import { downloadZip, filesFor } from "@/lib/export";

type Slide =
  | { key: string; kind: "version"; design: Design; version: Version }
  | { key: string; kind: "pending"; design: Design; stage: number; label: string }
  | { key: string; kind: "failed"; design: Design; message: string };

const note = (msg: string) => toast(msg, { position: "top-center" });

/** Every version of this design and its variations, in order, plus a live slide for anything still being made. */
function buildSlides(family: Design[], versions: Version[], stages: Map<string, number>): Slide[] {
  const out: Slide[] = [];
  for (const d of family) {
    const vs = versions.filter((v) => v.design_id === d.id).sort((a, b) => a.version - b.version);
    for (const v of vs) out.push({ key: `${d.id}:v${v.version}`, kind: "version", design: d, version: v });
    const st = stages.get(d.id);
    if (st !== undefined) {
      const label = vs.length ? "New version in the making" : d.title.endsWith("Variation") ? "Variation in the making" : "Design in the making";
      out.push({ key: `${d.id}:pending`, kind: "pending", design: d, stage: st, label });
    } else if (!vs.length || d.status === "queued" || d.status === "generating") {
      const interrupted = d.status === "queued" || d.status === "generating";
      out.push({ key: `${d.id}:failed`, kind: "failed", design: d, message: interrupted ? "This update was interrupted." : d.error || "This design couldn't be generated." });
    }
  }
  return out;
}

export function DesignViewer({ design, versions: initialVersions, onClose }: { design: Design; versions: Version[]; onClose: () => void }) {
  const qc = useQueryClient();
  const stages = useRunnerStages();
  const { data } = useQuery(projectQuery(design.project_id));
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<Device>(outputType(design.output_type).device);
  const [key, setKey] = useState(`${design.id}:v${design.current_version}`);
  const [want, setWant] = useState<string | null>(null);
  const [starting, setStarting] = useState<string | null>(null);
  const [ask, setAsk] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const settle = useRef<number | undefined>(undefined);
  const placed = useRef(false);
  const size = DEVICE_SIZES[device];

  const slides = useMemo(() => {
    const all = data?.designs ?? [design];
    const family = all
      .filter((d) => d.id === design.id || (!!design.message_id && d.message_id === design.message_id && d.output_type === design.output_type))
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    return buildSlides(family.length ? family : [design], data?.versions ?? initialVersions, stages);
  }, [data, design, initialVersions, stages]);

  let idx = slides.findIndex((s) => s.key === key);
  if (idx < 0) {
    // A slide that was being made has finished (or the key is stale): land on that design's latest slide.
    const did = key.split(":")[0];
    idx = slides.reduce((last, s, i) => (s.design.id === did ? i : last), -1);
    if (idx < 0) idx = 0;
  }
  const slide = slides[idx];
  const cur = slide?.design ?? design;
  const ver = slide?.kind === "version" ? slide.version : null;
  const busy = stages.has(cur.id);

  // Jump to a slide as soon as it exists (e.g. a variation that was just started).
  useEffect(() => {
    if (want && slides.some((s) => s.key === want)) { setKey(want); setWant(null); }
  }, [want, slides]);

  // Keep the scroll position on the current slide.
  useEffect(() => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const left = idx * el.clientWidth;
    if (Math.abs(el.scrollLeft - left) > 4) el.scrollTo({ left, behavior: placed.current ? "smooth" : "instant" });
    placed.current = true;
  }, [idx, mode, slides.length]);

  function onScroll() {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = track.current;
      if (!el) return;
      const s = slides[Math.round(el.scrollLeft / el.clientWidth)];
      if (s && s.key !== slide?.key) setKey(s.key);
    }, 120);
  }

  const go = (i: number) => { const s = slides[Math.max(0, Math.min(slides.length - 1, i))]; if (s) setKey(s.key); };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
      if (!typing && e.key === "ArrowLeft") go(idx - 1);
      if (!typing && e.key === "ArrowRight") go(idx + 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => { const el = input.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 140) + "px"; } }, [ask]);

  // Work from the version being looked at, not only the latest one.
  const base = ver ? { ...cur, current_version: ver.version } : cur;

  async function start(name: string, target: string, fn: () => Promise<unknown>, msg: string) {
    if (starting) return;
    setStarting(name);
    setMode("preview");
    setWant(target);
    try { await fn(); note(msg); }
    catch (e) { setWant(null); toast.error(e instanceof Error ? e.message : "Something went wrong", { position: "top-center" }); throw e; }
    finally { setStarting(null); }
  }

  const regenerate = () => start("regenerate", `${cur.id}:pending`, () => regenerateDesign(base, qc), "Making a fresh direction — swipe back to see the previous one").catch(() => {});
  const variation = () => {
    const id = crypto.randomUUID();
    return start("variation", `${id}:pending`, () => createVariation(base, qc, id), "Variation started — swipe back to compare").catch(() => {});
  };
  async function sendChange() {
    const prompt = ask.trim();
    if (!prompt || busy || starting) return;
    setAsk("");
    await start("refine", `${cur.id}:pending`, () => refineDesign(base, prompt, qc), "Applying your change — the current version stays one swipe back").catch(() => setAsk(prompt));
  }
  const run = (fn: () => Promise<unknown>, ok?: string) => fn().then(() => ok && note(ok)).catch((e) => toast.error(e?.message ?? "Failed", { position: "top-center" }));

  const devices: { id: Device; icon: typeof Monitor }[] = [{ id: "desktop", icon: Monitor }, { id: "tablet", icon: Tablet }, { id: "mobile", icon: Smartphone }];
  const kind = skeletonKind(cur.output_type, device);
  const spin = (name: string, I: typeof RotateCw) => (starting === name ? <Loader2 className="size-3.5 animate-spin" /> : <I className="size-3.5" />);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background animate-rise" role="dialog" aria-label={cur.title}>
      <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2 sm:px-4">
        <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close"><X className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <h2 key={cur.id} className="animate-word truncate text-sm font-medium">{cur.title}</h2>
          <p className="truncate text-xs text-muted-foreground">
            {outputType(cur.output_type).label}
            {ver ? ` · v${ver.version}` : slide?.kind === "pending" ? " · in the making" : ""}
            {slides.length > 1 ? ` · ${idx + 1} of ${slides.length}` : ""}
          </p>
        </div>
        <div className="flex rounded-lg border bg-card p-0.5">
          {devices.map(({ id, icon: I }) => (
            <button key={id} onClick={() => setDevice(id)} aria-label={DEVICE_SIZES[id].label} className={`rounded-md p-1.5 transition-colors ${device === id ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}><I className="size-4" /></button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" disabled={busy || !!starting} onClick={regenerate}>{spin("regenerate", RotateCw)}<span className="hidden md:inline">{busy ? "Working…" : "Regenerate"}</span></Button>
          <Button size="sm" variant="ghost" disabled={!ver || !!starting} onClick={variation}>{spin("variation", Shuffle)}<span className="hidden md:inline">Variation</span></Button>
          <Button size="sm" variant="ghost" disabled={!ver} onClick={() => ver && run(() => downloadZip(ver.code, cur.title), "Code downloaded")}><Download className="size-3.5" /><span className="hidden md:inline">Export</span></Button>
          <Button size="sm" variant={cur.saved ? "secondary" : "brand"} onClick={() => run(() => patchDesign(cur, { saved: !cur.saved }, qc), cur.saved ? "Removed from saved" : "Saved")}>
            <Bookmark className={`size-3.5 ${cur.saved ? "fill-current" : ""}`} />{cur.saved ? "Saved" : "Save"}
          </Button>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 bg-canvas">
        {mode === "preview" ? (
          <div ref={track} onScroll={onScroll} className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden scrollbar-none">
            {slides.map((s, i) => (
              <section key={s.key} aria-label={`${i + 1} of ${slides.length}`} className="relative h-full w-full shrink-0 snap-center p-3 sm:px-14 sm:py-6">
                <div className="relative mx-auto h-full overflow-hidden rounded-xl border bg-card shadow-soft transition-[max-width] duration-700 ease-fluid" style={{ maxWidth: size.w }}>
                  {s.kind === "version" && (Math.abs(i - idx) <= 1
                    ? <PreviewFrame key={s.version.id} code={s.version.code} width={size.w} height={size.h} interactive fit="width" placeholder={<InterfaceSkeleton kind={kind} />} />
                    : <InterfaceSkeleton kind={kind} />)}
                  {s.kind === "pending" && (
                    <div className="absolute inset-0 animate-rise">
                      <div aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-brand skeleton-sheen-brand" />
                      <InterfaceSkeleton kind={kind} stage={s.stage} />
                      <div className="absolute inset-x-0 bottom-6 flex justify-center">
                        <div className="flex items-center gap-2.5 rounded-full border bg-card/95 py-2 pl-3.5 pr-4 text-xs shadow-soft backdrop-blur-sm">
                          <span className="flex gap-1" aria-hidden>
                            {STAGES.map((_, j) => (
                              <span key={j} className={`h-1 rounded-full transition-[width,background-color] duration-700 ease-fluid ${s.stage > j ? "w-3 bg-foreground/70" : s.stage === j ? "w-5 skeleton" : "w-1.5 bg-border"}`} />
                            ))}
                          </span>
                          <span className="font-medium">{s.label}</span>
                          <span key={s.stage} className="animate-word text-muted-foreground">{s.stage === -1 ? "Queued" : STAGES[s.stage] ?? "Finalizing preview"}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  {s.kind === "failed" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                      <AlertCircle className="size-5 text-destructive" />
                      <p className="max-w-xs text-sm text-muted-foreground">{s.message}</p>
                      <Button size="sm" variant="outline" onClick={() => start("retry", `${s.design.id}:pending`, () => retryDesign(s.design, qc), "Trying again").catch(() => {})}><RotateCw className="size-3.5" />Retry</Button>
                    </div>
                  )}
                  {s.kind === "version" && s.version.version !== s.design.current_version && i === idx && (
                    <div className="absolute inset-x-0 top-3 flex justify-center">
                      <div className="flex animate-rise items-center gap-2 rounded-full border bg-card/95 py-1 pl-3 pr-1 text-xs text-muted-foreground shadow-soft backdrop-blur-sm">
                        Not the current version
                        <button onClick={() => run(() => patchDesign(s.design, { current_version: s.version.version }, qc), `v${s.version.version} is now the current version`)} className="rounded-full bg-secondary px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-accent">Use this one</button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mx-auto h-full max-w-5xl p-3 sm:p-6">
            {ver
              ? <CodeView files={filesFor(ver.code, cur.title)} onDownload={() => run(() => downloadZip(ver.code, cur.title), "Code downloaded")} />
              : <div className="grid h-full place-items-center text-sm text-muted-foreground">The code appears here as soon as this design is ready.</div>}
          </div>
        )}
        {slides.length > 1 && (
          <>
            <button onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous design" className="absolute left-2 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border bg-card/90 text-foreground shadow-soft backdrop-blur-md transition-[opacity,transform] duration-200 ease-fluid hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:left-3"><ChevronLeft className="size-4" /></button>
            <button onClick={() => go(idx + 1)} disabled={idx === slides.length - 1} aria-label="Next design" className="absolute right-2 top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border bg-card/90 text-foreground shadow-soft backdrop-blur-md transition-[opacity,transform] duration-200 ease-fluid hover:scale-105 disabled:pointer-events-none disabled:opacity-0 sm:right-3"><ChevronRight className="size-4" /></button>
          </>
        )}
      </main>

      <footer className="flex flex-col items-center gap-2.5 border-t bg-background px-3 py-3">
        {slides.length > 1 && (
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Designs">
            {slides.map((s, i) => (
              <button key={s.key} role="tab" aria-selected={i === idx} aria-label={`Show ${i + 1} of ${slides.length}`} onClick={() => go(i)} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ease-fluid ${i === idx ? "w-6 bg-foreground" : s.kind === "pending" ? "w-3 skeleton" : "w-1.5 bg-border hover:bg-muted-foreground"}`} />
            ))}
          </div>
        )}
        <div className="flex w-full max-w-2xl items-end gap-1.5 rounded-[22px] border bg-card py-1.5 pl-4 pr-1.5 shadow-soft transition-shadow focus-within:shadow-lift">
          <textarea
            ref={input}
            value={ask}
            rows={1}
            onChange={(e) => setAsk(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendChange(); } }}
            placeholder={busy ? "Applying your change…" : `Tell Awanc what to change in ${cur.title}…`}
            aria-label="Describe a change to this design"
            className="min-h-9 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button size="icon" variant="brand" className="size-9 shrink-0 rounded-full" disabled={!ask.trim() || busy || !!starting} onClick={() => void sendChange()} aria-label="Apply change">{starting === "refine" ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}</Button>
        </div>
        <div className="relative grid grid-cols-2 rounded-full border bg-card p-1 shadow-soft">
          <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-primary transition-transform duration-300 ease-fluid" style={{ transform: mode === "code" ? "translateX(100%)" : "none" }} />
          {(["preview", "code"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`relative z-10 rounded-full px-7 py-2 text-sm font-medium capitalize transition-colors duration-200 ${mode === m ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{m}</button>
          ))}
        </div>
      </footer>
    </div>
  );
}
