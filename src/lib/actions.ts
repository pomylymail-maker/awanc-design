import { supabase } from "@/integrations/supabase/client";
import { enqueue } from "./runner";
import type { Design } from "./project-data";
import type { QueryClient } from "@tanstack/react-query";

async function contextFor(design: Design) {
  const [{ data: msg }, { data: msgs }] = await Promise.all([
    design.message_id ? supabase.from("messages").select("*").eq("id", design.message_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("messages").select("content,role").eq("project_id", design.project_id).eq("role", "user").order("created_at").limit(10),
  ]);
  const { data: last } = await supabase.from("design_versions").select("prompt").eq("design_id", design.id).eq("version", design.current_version).maybeSingle();
  return {
    prompt: last?.prompt || msg?.content || design.title,
    settings: (msg?.settings as Record<string, string>) ?? {},
    references: msg?.attachments ?? [],
    history: (msgs ?? []).map((m) => m.content).slice(0, -1),
  };
}

export async function retryDesign(design: Design, qc: QueryClient) {
  const c = await contextFor(design);
  await supabase.from("designs").update({ status: "queued", error: null }).eq("id", design.id);
  await qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  enqueue([{ designId: design.id, projectId: design.project_id, mode: design.current_version ? "refine" : "new", baseVersion: design.current_version || null, ...c }]);
}

export async function regenerateDesign(design: Design, qc: QueryClient) {
  const c = await contextFor(design);
  await supabase.from("designs").update({ status: "queued", error: null }).eq("id", design.id);
  await qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  enqueue([{ designId: design.id, projectId: design.project_id, mode: design.current_version ? "variation" : "new", baseVersion: design.current_version || null, ...c }]);
}

export async function createVariation(design: Design, qc: QueryClient) {
  const c = await contextFor(design);
  const { data, error } = await supabase.from("designs").insert({
    project_id: design.project_id, message_id: design.message_id, output_type: design.output_type,
    title: `${design.title} — Variation`, status: "queued", position: design.position + 1,
  }).select().single();
  if (error || !data) throw error;
  await qc.invalidateQueries({ queryKey: ["project", design.project_id] });
  enqueue([{ designId: data.id, projectId: design.project_id, mode: "variation", baseVersion: design.current_version || null, ...c }]);
}

export async function patchDesign(design: Design, patch: Partial<Pick<Design, "saved" | "favorite" | "current_version" | "title">>, qc: QueryClient) {
  const { error } = await supabase.from("designs").update(patch).eq("id", design.id);
  if (error) throw error;
  await Promise.all([
    qc.invalidateQueries({ queryKey: ["project", design.project_id] }),
    qc.invalidateQueries({ queryKey: ["library"] }),
  ]);
}

export async function deleteDesign(design: Design, qc: QueryClient) {
  await supabase.from("designs").delete().eq("id", design.id);
  await qc.invalidateQueries({ queryKey: ["project", design.project_id] });
}
