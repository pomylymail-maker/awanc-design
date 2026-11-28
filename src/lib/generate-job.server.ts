import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

import { savedAttempt, type GenerationRequest as GenJob } from "./generation-request";

/** Runs one design job end to end and records the outcome on the design row. */
export async function runGeneration(supabase: SupabaseClient<Database>, claims: unknown, data: GenJob) {
  const { generateDesignCode, GatewayError } = await import("./ai/generate.server");
  const { outputType, DEVICE_SIZES } = await import("./output-types");
  const { data: design, error } = await supabase.from("designs").select("*").eq("id", data.designId).single();
  if (error || !design) return { ok: false as const, error: "Design not found" };

  let previousCode: string | null = null;
  if (data.mode !== "new" && data.baseVersion) {
    const { data: v, error: sourceError } = await supabase.from("design_versions").select("code").eq("design_id", data.sourceDesignId ?? design.id).eq("version", data.baseVersion).single();
    if (sourceError || !v) return { ok: false as const, error: "The original version couldn't be loaded. Nothing was changed." };
    previousCode = v?.code ?? null;
  }
  const { data: claimed, error: claimError } = await supabase.from("designs").update({ status: "generating", stage: savedAttempt(data), error: null, updated_at: new Date().toISOString() }).eq("id", design.id).eq("status", "queued").select("id").maybeSingle();
  if (claimError) return { ok: false as const, error: "Couldn't start this attempt. Please try again." };
  if (!claimed) return { ok: false as const, error: "This design is already running or finished. Reopen it to see its latest result." };

  const ot = outputType(design.output_type);
  const size = DEVICE_SIZES[ot.device];
  try {
    const out = await generateDesignCode({
      prompt: data.prompt, outputId: ot.id, outputLabel: ot.label, device: ot.device,
      viewport: `${size.w}x${size.h}px`, settings: data.settings, references: data.references,
      previousCode, mode: data.mode, history: data.history,
    });
    const { data: last } = await supabase.from("design_versions").select("version").eq("design_id", design.id).order("version", { ascending: false }).limit(1).maybeSingle();
    const version = (last?.version ?? 0) + 1;
    const { error: vErr } = await supabase.from("design_versions").insert({
      design_id: design.id, version, prompt: data.prompt, code: out.code,
      metadata: JSON.parse(JSON.stringify({ mode: data.mode, outputType: design.output_type, device: ot.device, direction: out.direction })),
    });
    if (vErr) throw new Error(vErr.message);
    const title = data.mode === "new" || design.title === "Untitled" ? out.title : design.title;
    const { error: readyError } = await supabase.from("designs").update({ status: "ready", current_version: version, error: null, title, updated_at: new Date().toISOString() }).eq("id", design.id);
    if (readyError) throw new Error("Your code was saved, but the design status couldn't be updated. Reopen the design before retrying.");
    await notify("design-ready", claims, design.id + "-v" + version, {
      title, outputType: ot.label, projectId: design.project_id,
      kind: data.mode === "new" ? "design" : data.mode === "variation" ? "variation" : "update",
    });
    return { ok: true as const, version };
  } catch (e) {
    const msg = e instanceof GatewayError || e instanceof Error ? e.message : "Generation failed";
    console.error("generateDesign failed", e);
    await supabase.from("designs").update({ status: design.current_version > 0 ? "ready" : "failed", error: msg, updated_at: new Date().toISOString() }).eq("id", design.id);
    await notify("design-failed", claims, design.id + "-fail-" + Date.now(), { title: design.title, outputType: ot.label, projectId: design.project_id });
    return { ok: false as const, error: msg };
  }
}

async function notify(template: string, claims: unknown, key: string, templateData: Record<string, string>) {
  const email = (claims as { email?: string } | null)?.email;
  if (!email) return;
  try {
    const { sendTemplateEmail } = await import("./email-templates/send-email");
    await sendTemplateEmail(template, email, { templateData, idempotencyKey: `${template}-${key}` });
  } catch (e) {
    console.error("notify email failed", e);
  }
}
