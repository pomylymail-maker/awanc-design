import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { X, Monitor, Tablet, Smartphone, RotateCw, Download, Bookmark, Shuffle, ArrowUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PreviewFrame } from "./preview-frame";
import { CodeView } from "./code-view";
import { DEVICE_SIZES, STAGES, outputType, type Device } from "@/lib/output-types";
import { useRunnerStages } from "@/lib/runner";
import type { Design, Version } from "@/lib/project-data";
import { createVariation, patchDesign, refineDesign, regenerateDesign } from "@/lib/actions";
import { downloadZip, filesFor } from "@/lib/export";

export function DesignViewer({ design, versions, onClose }: { design: Design; versions: Version[]; onClose: () => void }) {
  const qc = useQueryClient();
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<Device>(outputType(design.output_type).device);
  const sorted = [...versions].sort((a, b) => b.version - a.version);
  const version = versions.find((v) => v.version === design.current_version) ?? sorted[0];
  const size = DEVICE_SIZES[device];
  const stage = useRunnerStages().get(design.id);
  const working = stage !== undefined;
  const [ask, setAsk] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { const el = input.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 140) + "px"; } }, [ask]);

  async function sendChange() {
    const prompt = ask.trim();
    if (!prompt || working) return;
    setAsk("");
    setMode("preview");
    try { await refineDesign(design, prompt, qc); }
    catch (e) { setAsk(prompt); toast.error(e instanceof Error ? e.message : "Couldn't start the change"); }
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  if (!version) return null;
  const run = (fn: () => Promise<unknown>, ok?: string) => fn().then(() => ok && toast.success(ok)).catch((e) => toast.error(e?.message ?? "Failed"));
  const devices: { id: Device; icon: typeof Monitor }[] = [{ id: "desktop", icon: Monitor }, { id: "tablet", icon: Tablet }, { id: "mobile", icon: Smartphone }];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background animate-rise" role="dialog" aria-label={design.title}>
      <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2 sm:px-4">
        <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close"><X className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium">{design.title}</h2>
          <p className="text-xs text-muted-foreground">{outputType(design.output_type).label}</p>
        </div>
        <div className="flex rounded-lg border bg-card p-0.5">
          {devices.map(({ id, icon: I }) => (
            <button key={id} onClick={() => setDevice(id)} aria-label={DEVICE_SIZES[id].label} className={`rounded-md p-1.5 transition-colors ${device === id ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}><I className="size-4" /></button>
          ))}
        </div>
        <Select value={String(version.version)} onValueChange={(v) => run(() => patchDesign(design, { current_version: Number(v) }, qc))}>
          <SelectTrigger className="h-9 w-[92px]"><SelectValue /></SelectTrigger>
          <SelectContent>{sorted.map((v) => <SelectItem key={v.id} value={String(v.version)}>v{v.version}</SelectItem>)}</SelectContent>
        </Select>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => run(() => regenerateDesign(design, qc), "Regenerating a new direction")}><RotateCw className="size-3.5" /><span className="hidden md:inline">Regenerate</span></Button>
          <Button size="sm" variant="ghost" onClick={() => run(() => createVariation(design, qc), "Variation queued")}><Shuffle className="size-3.5" /><span className="hidden md:inline">Variation</span></Button>
          <Button size="sm" variant="ghost" onClick={() => run(() => downloadZip(version.code, design.title))}><Download className="size-3.5" /><span className="hidden md:inline">Export</span></Button>
          <Button size="sm" variant={design.saved ? "secondary" : "brand"} onClick={() => run(() => patchDesign(design, { saved: !design.saved }, qc), design.saved ? "Removed from saved" : "Saved")}>
            <Bookmark className={`size-3.5 ${design.saved ? "fill-current" : ""}`} />{design.saved ? "Saved" : "Save"}
          </Button>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 bg-canvas p-3 sm:p-6">
        {working && (
          <div className="pointer-events-none absolute inset-x-0 top-5 z-10 flex justify-center sm:top-8">
            <div className="flex animate-rise items-center gap-2 rounded-full border bg-card/90 px-4 py-2 text-xs text-muted-foreground shadow-soft backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-foreground/60 animate-breathe" />
              <span key={stage} className="animate-word">{stage === -1 ? "Queued — applying your change next" : `${STAGES[stage] ?? "Finalizing preview"}…`}</span>
            </div>
          </div>
        )}
        {mode === "preview" ? (
          <div key="preview" className={`h-full animate-rise transition-opacity duration-300 ${working ? "opacity-60" : ""}`}><div className="mx-auto h-full overflow-hidden rounded-xl border bg-card shadow-soft transition-[max-width] duration-700 ease-fluid" style={{ maxWidth: size.w }}>
            <PreviewFrame key={version.id} code={version.code} width={size.w} height={size.h} interactive fit="width" />
          </div></div>
        ) : (
          <div className="mx-auto h-full max-w-5xl">
            <CodeView files={filesFor(version.code, design.title)} onDownload={() => run(() => downloadZip(version.code, design.title))} />
          </div>
        )}
      </main>

      <footer className="flex flex-col items-center gap-2.5 border-t bg-background px-3 py-3">
        <div className="flex w-full max-w-2xl items-end gap-1.5 rounded-[22px] border bg-card py-1.5 pl-4 pr-1.5 shadow-soft transition-shadow focus-within:shadow-lift">
          <textarea
            ref={input}
            value={ask}
            rows={1}
            onChange={(e) => setAsk(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendChange(); } }}
            placeholder={working ? "Applying your change…" : `Tell Awanc what to change in ${design.title}…`}
            aria-label="Describe a change to this design"
            className="min-h-9 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button size="icon" variant="brand" className="size-9 shrink-0 rounded-full" disabled={!ask.trim() || working} onClick={() => void sendChange()} aria-label="Apply change"><ArrowUp className="size-4" /></Button>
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
