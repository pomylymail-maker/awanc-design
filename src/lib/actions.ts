import { supabase } from "@/integrations/supabase/client";
import { enqueue, isDesignBusy, markQueued, unmarkQueued } from "./runner";
import type { Design, Version } from "./project-data";
import type { Message } from "./project-data";
import type { QueryClient } from "@tanstack/react-query";
import { retryAttempt, savedAttempt, type GenerationRequest } from "./generation-request";

type ProjectData = { project: unknown; messages: Message[]; designs: Design[]; versions: Version[] };
type LibraryData = { designs: Design[]; versions: Version[] };

/** Applies a change to the cached screens right away so the click shows instantly; returns an undo. */
function optimistic(qc: QueryClient, design: Design, fn: (list: Design[]) => Design[]) {
  const pKey = ["project", design.project_id];
  const prevP = qc.getQueryData<ProjectData>(pKey);
  const prevL = qc.getQueryData<LibraryData>(["library"]);
  if (prevP) qc.setQueryData<ProjectData>(pKey, { ...prevP, designs: fn(prevP.designs) });
  if (prevL) qc.setQueryData<LibraryData>(["library"], { ...prevL, designs: fn(prevL.designs) });
  return () => {
    if (prevP) qc.setQueryData(pKey, prevP);
    if (prevL) qc.setQueryData(["library"], prevL);
  };
}

async function contextFor(design: Design) {
  const [{ data: msg }, { data: msgs }, { data: last }] = await Promise.all([
    design.message_id ? supabase.from("messages").select("*").eq("id", design.message_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("messages").select("content,role").eq("project_id", design.project_id).eq("role", "user").order("created_at").limit(10),
    supabase.from("design_versions").select("prompt").eq("design_id", design.id).eq("version", design.current_version).maybeSingle(),
  ]);
  return {
    prompt: msg?.content || last?.prompt || design.title,
    settings: (msg?.settings as Record<string, string>) ?? {},
    references: msg?.attachments ?? [],
    history: (msgs ?? []).map((m) => m.content).slice(0, -1),
  };
}

async function requeue(design: Design, qc: QueryClient, mode: "refine" | "variation", retry = false) {
  if (isDesignBusy(design.id)) throw new Error("This design is already being updated");
  markQueued([design.id]);
  try {
    const saved = retry ? retryAttempt(design.stage, design.id) : null;
    const request: GenerationRequest = saved ?? { designId: design.id, mode: design.current_version ? mode : "new", baseVersion: design.current_version || null, ...(await contextFor(design)) };
    const upd = await supabase.from("designs").update({ status: "queued", stage: savedAttempt(request), error: null }).eq("id", design.id);
    if (upd.error) throw upd.error;
    enqueue([{ ...request, projectId: design.project_id }]);
    void qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  } catch (e) {
    unmarkQueued([design.id]);
    throw e;
  }
}

export const retryDesign = (design: Design, qc: QueryClient) => requeue(design, qc, "refine", true);
export const regenerateDesign = (design: Design, qc: QueryClient) => requeue(design, qc, "variation");

export async function createVariation(design: Design, qc: QueryClient, id: string = crypto.randomUUID()) {
  if (isDesignBusy(design.id)) throw new Error("Wait for this design's update before starting another variation");
  const now = new Date().toISOString();
  const row = {
    id, project_id: design.project_id, message_id: design.message_id, output_type: design.output_type,
    title: `${design.title} — Variation`, status: "queued", position: design.position + 1,
  };
  // The new card appears straight away while it is saved.
  const undo = optimistic(qc, design, (list) => [...list, { ...design, ...row, stage: null, error: null, saved: false, favorite: false, current_version: 0, created_at: now, updated_at: now }]);
  markQueued([id]);
  try {
    const c = await contextFor(design);
    const request: GenerationRequest = { designId: id, sourceDesignId: design.id, mode: "variation", baseVersion: design.current_version || null, ...c };
    const ins = await supabase.from("designs").insert({ ...row, stage: savedAttempt(request) });
    if (ins.error) throw ins.error;
    enqueue([{ ...request, projectId: design.project_id }]);
    void qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  } catch (e) {
    unmarkQueued([id]);
    undo();
    throw e;
  }
}

export async function patchDesign(design: Design, patch: Partial<Pick<Design, "saved" | "favorite" | "current_version" | "title">>, qc: QueryClient) {
  const undo = optimistic(qc, design, (list) => list.map((d) => (d.id === design.id ? { ...d, ...patch } : d)));
  const { error } = await supabase.from("designs").update(patch).eq("id", design.id);
  if (error) { undo(); throw error; }
  void qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  void qc.invalidateQueries({ queryKey: ["library"] });
}

export async function deleteDesign(design: Design, qc: QueryClient) {
  const undo = optimistic(qc, design, (list) => list.filter((d) => d.id !== design.id));
  const { error } = await supabase.from("designs").delete().eq("id", design.id);
  if (error) { undo(); throw error; }
  void qc.invalidateQueries({ queryKey: ["project", design.project_id] });
}

/** Follow-up from the enlarged view: changes only this design, keeping the rest as they are. */
export async function refineDesign(design: Design, prompt: string, qc: QueryClient) {
  if (isDesignBusy(design.id)) throw new Error("This design is already being updated");
  const undo = optimistic(qc, design, (list) => list.map((d) => (d.id === design.id ? { ...d, status: "queued", error: null } : d)));
  markQueued([design.id]);
  try {
    const c = await contextFor(design);
    const request: GenerationRequest = { designId: design.id, mode: design.current_version ? "refine" : "new", baseVersion: design.current_version || null, ...c, prompt, history: [...c.history, c.prompt].slice(-6) };
    const [mRes, upd] = await Promise.all([
      supabase.from("messages").insert([
        { project_id: design.project_id, role: "user", content: prompt, settings: {}, attachments: [] },
        { project_id: design.project_id, role: "assistant", created_at: new Date(Date.now() + 5).toISOString(), content: `Refining ${design.title}. Other designs stay as they are.` },
      ]),
      supabase.from("designs").update({ status: "queued", stage: savedAttempt(request), error: null }).eq("id", design.id),
    ]);
    if (mRes.error) throw mRes.error;
    if (upd.error) throw upd.error;
    enqueue([{ ...request, projectId: design.project_id }]);
    void qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  } catch (e) {
    unmarkQueued([design.id]);
    undo();
    throw e;
  }
}
