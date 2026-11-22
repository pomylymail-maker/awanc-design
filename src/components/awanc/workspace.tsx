import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { projectQuery, versionFor, type Design } from "@/lib/project-data";
import { DEFAULT_SETTINGS, outputType, type GenSettings, type OutputTypeId } from "@/lib/output-types";
import { enqueue, useRunnerStages } from "@/lib/runner";
import { routeRefinement } from "@/lib/designs.functions";
import { Composer } from "./composer";
import { DesignCard } from "./design-card";
import { DesignViewer } from "./design-viewer";
import { FluidField, FluidWords, trackPointer } from "./fluid-field";
import { CardSkeleton, WorkspaceSkeleton, skeletonKind } from "./skeletons";

const SUGGESTIONS = [
  "Design a premium fashion storefront.",
  "Create a beautiful personal finance app.",
  "Build a modern SaaS dashboard.",
  "Design a minimalist architecture portfolio.",
];

function gridFor(n: number) {
  if (n <= 1) return "grid-cols-1 max-w-4xl";
  if (n === 2) return "grid-cols-1 md:grid-cols-2";
  if (n === 4) return "grid-cols-1 md:grid-cols-2";
  return "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";
}

export function Workspace({ projectId }: { projectId: string | null }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const stages = useRunnerStages();
  const { data, isPending } = useQuery({ ...projectQuery(projectId ?? "none"), enabled: !!projectId });
  const [seed, setSeed] = useState("");
  const [busy, setBusy] = useState(false);
  // Shown instantly on send, before the database and AI have answered.
  const [pending, setPending] = useState<{ prompt: string; types: OutputTypeId[]; references: string[]; refine: boolean } | null>(null);
  const [settings, setSettings] = useState<GenSettings>(DEFAULT_SETTINGS);
  const [open, setOpen] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const messages = data?.messages ?? [];
  const designs = data?.designs ?? [];
  const versions = data?.versions ?? [];
  const empty = (!projectId || (data && messages.length === 0)) && !pending;

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages.length, designs.length, pending]);

  const byMessage = useMemo(() => {
    const m = new Map<string, Design[]>();
    for (const d of designs) if (d.message_id) m.set(d.message_id, [...(m.get(d.message_id) ?? []), d]);
    return m;
  }, [designs]);

  async function submit({ prompt, types, references }: { prompt: string; types: OutputTypeId[]; references: string[] }) {
    setBusy(true);
    setPending({ prompt, types, references, refine: designs.length > 0 });
    try {
      const history = messages.filter((m) => m.role === "user").map((m) => m.content).slice(-6);
      const s = settings as unknown as Record<string, string>;

      // Follow-up: route to existing designs when they exist.
      if (projectId && designs.length) {
        const pid = projectId;
        const list = designs.filter((d) => d.current_version > 0).map((d, i) => ({ index: i + 1, title: d.title, type: outputType(d.output_type).label, d }));
        const r = list.length ? await routeRefinement({ data: { prompt, designs: list.map(({ d: _d, ...x }) => x) } }) : { ok: true, indices: [] as number[] };
        const targets = list.filter((x) => r.indices.includes(x.index)).map((x) => x.d);
        if (targets.length) {
          const [mRes, dRes] = await Promise.all([
            supabase.from("messages").insert([
              { project_id: pid, role: "user", content: prompt, settings: s, attachments: references },
              { project_id: pid, role: "assistant", created_at: new Date(Date.now() + 5).toISOString(), content: `Refining ${targets.map((t) => t.title).join(", ")}. Other designs stay as they are.` },
            ]),
            supabase.from("designs").update({ status: "queued", error: null }).in("id", targets.map((t) => t.id)),
          ]);
          if (mRes.error) throw mRes.error;
          if (dRes.error) throw dRes.error;
          enqueue(targets.map((t) => ({ designId: t.id, projectId: pid, prompt, mode: "refine" as const, baseVersion: t.current_version, settings: s, references, history })));
          await qc.invalidateQueries({ queryKey: ["project", pid] });
          return true;
        }
      }

      if (!types.length) { toast.error("Pick at least one output type for new designs"); return false; }

      // IDs are made here so the rows can be written back-to-back without waiting on each reply.
      const isNew = !projectId;
      let created: unknown = null;
      const pid = projectId ?? crypto.randomUUID();
      const msgId = crypto.randomUUID();
      if (isNew) {
        const { data: p, error } = await supabase.from("projects").insert({ id: pid, title: prompt.slice(0, 60) }).select().single();
        if (error) throw error;
        created = p;
      }
      const { data: msg, error: mErr } = await supabase.from("messages").insert({ id: msgId, project_id: pid, role: "user", content: prompt, output_types: types, settings: s, attachments: references }).select().single();
      if (mErr) throw mErr;
      const [{ data: rows, error: dErr }] = await Promise.all([
        supabase.from("designs").insert(types.map((t, i) => ({ project_id: pid, message_id: msgId, output_type: t, title: outputType(t).label, status: "queued", position: i }))).select(),
        isNew ? Promise.resolve() : supabase.from("projects").update({ updated_at: new Date().toISOString() }).eq("id", pid).then(() => undefined),
      ]);
      if (dErr) throw dErr;
      const ordered = [...rows].sort((a, b) => a.position - b.position);
      enqueue(ordered.map((d) => ({ designId: d.id, projectId: pid, prompt, mode: "new" as const, baseVersion: null, settings: s, references, history })));
      void qc.invalidateQueries({ queryKey: ["projects"] });
      if (isNew) {
        // Hand the new page everything it needs so it opens instantly instead of loading.
        qc.setQueryData(["project", pid], { project: created, messages: [msg], designs: ordered, versions: [] });
        await navigate({ to: "/p/$projectId", params: { projectId: pid } });
      } else {
        await qc.invalidateQueries({ queryKey: ["project", pid] });
      }
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't start the generation");
      return false;
    } finally {
      setPending(null);
      setBusy(false);
    }
  }

  const openDesign = designs.find((d) => d.id === open);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto">
        {projectId && isPending ? (
          <WorkspaceSkeleton />
        ) : empty ? (
          <div className="relative flex min-h-full items-center justify-center overflow-hidden">
            <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_42%,black_30%,transparent_80%)]"><FluidField /></div>
            <div className="grain absolute inset-0" />
          <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center justify-center px-6 pb-48 pt-20 text-center">
            <h1 className="relative text-4xl font-medium tracking-[-0.035em] sm:text-6xl sm:leading-[1.05]">
              <FluidWords text="What will we" />
              <span className="animate-word pr-2 font-display text-[1.12em] font-normal italic text-brand" style={{ animationDelay: "230ms" }}>design</span>
              <FluidWords text="today?" delay={300} />
            </h1>
            <p className="relative mt-5 animate-rise text-muted-foreground [animation-delay:500ms]">From a single idea to an extraordinary interface.</p>
            <div className="relative mt-10 grid w-full gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s, i) => (
                <button key={s} onPointerMove={trackPointer} onClick={() => setSeed(s + " ")} style={{ animationDelay: `${600 + i * 70}ms` }} className="ink-hover animate-rise rounded-xl border bg-card/70 px-4 py-3.5 text-left text-sm text-muted-foreground backdrop-blur-md transition-[transform,color,box-shadow,border-color] duration-200 ease-fluid hover:-translate-y-0.5 hover:border-foreground/15 hover:text-foreground hover:shadow-soft">{s}</button>
              ))}
            </div>
          </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-6xl space-y-10 px-4 pb-56 pt-8 sm:px-8">
            {messages.map((m) => {
              if (m.role === "assistant") return <p key={m.id} className="animate-rise text-sm text-muted-foreground">{m.content}</p>;
              const ds = (byMessage.get(m.id) ?? []).sort((a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at));
              return (
                <section key={m.id} className="space-y-5">
                  <div className="flex justify-end">
                    <div className="max-w-xl animate-rise rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground">
                      {m.content}
                      {m.attachments.length > 0 && <div className="mt-2 flex gap-1.5">{m.attachments.map((a, i) => <img key={i} src={a} alt="Reference" className="size-10 rounded-md object-cover" />)}</div>}
                    </div>
                  </div>
                  {ds.length > 0 && (
                    <div className={`mx-auto grid gap-5 ${gridFor(ds.length)}`}>
                      {ds.map((d) => <DesignCard key={d.id} design={d} large={ds.length === 1} version={versionFor(versions, d)} stage={stages.get(d.id)} onOpen={() => setOpen(d.id)} />)}
                    </div>
                  )}
                </section>
              );
            })}
            {pending && !messages.some((m) => m.role === "user" && m.content === pending.prompt && Date.now() - Date.parse(m.created_at) < 120_000) && (
              <section className="space-y-5">
                <div className="flex justify-end">
                  <div className="max-w-xl animate-rise rounded-2xl rounded-br-md bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground">
                    {pending.prompt}
                    {pending.references.length > 0 && <div className="mt-2 flex gap-1.5">{pending.references.map((a, i) => <img key={i} src={a} alt="Reference" className="size-10 rounded-md object-cover" />)}</div>}
                  </div>
                </div>
                {pending.refine ? (
                  <p className="flex animate-rise items-center gap-2 text-sm text-muted-foreground"><span className="size-1.5 rounded-full bg-foreground/60 animate-breathe" />Reading your request…</p>
                ) : (
                  <div className={`mx-auto grid gap-5 ${gridFor(pending.types.length)}`}>
                    {pending.types.map((t, i) => <CardSkeleton key={t} d={i * 80} kind={skeletonKind(t, outputType(t).device)} />)}
                  </div>
                )}
              </section>
            )}
            <div ref={end} />
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/95 to-transparent px-3 pb-4 pt-10 sm:px-8 sm:pb-6">
        <div className="pointer-events-auto mx-auto max-w-3xl">
          <Composer onSubmit={submit} busy={busy} seed={seed} hasDesigns={designs.length > 0} settings={settings} setSettings={setSettings} />
          <p className="mt-2 text-center text-[11px] text-muted-foreground">Each selected format becomes its own design. Follow-ups refine only the designs you mention.</p>
        </div>
      </div>
      {openDesign && <DesignViewer design={openDesign} versions={versions.filter((v) => v.design_id === openDesign.id)} onClose={() => setOpen(null)} />}
    </div>
  );
}
