import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const genSchema = z.object({
  designId: z.string().uuid(),
  prompt: z.string().min(1).max(8000),
  mode: z.enum(["new", "refine", "variation"]),
  baseVersion: z.number().int().nullable(),
  settings: z.record(z.string()),
  references: z.array(z.string().max(3_000_000)).max(4),
  history: z.array(z.string().max(2000)).max(10),
});

export const generateDesign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof genSchema>) => genSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { generateDesignCode, GatewayError } = await import("./ai/generate.server");
    const { outputType, DEVICE_SIZES } = await import("./output-types");
    const { data: design, error } = await supabase.from("designs").select("*").eq("id", data.designId).single();
    if (error || !design) return { ok: false as const, error: "Design not found" };

    let previousCode: string | null = null;
    if (data.mode !== "new" && data.baseVersion) {
      const { data: v } = await supabase.from("design_versions").select("code").eq("design_id", design.id).eq("version", data.baseVersion).single();
      previousCode = v?.code ?? null;
    }
    await supabase.from("designs").update({ status: "generating", error: null, updated_at: new Date().toISOString() }).eq("id", design.id);

    const ot = outputType(design.output_type);
    const size = DEVICE_SIZES[ot.device];
    try {
      const out = await generateDesignCode({
        prompt: data.prompt,
        outputId: ot.id,
        outputLabel: ot.label,
        device: ot.device,
        viewport: `${size.w}x${size.h}px`,
        settings: data.settings,
        references: data.references,
        previousCode,
        mode: data.mode,
        history: data.history,
      });
      const { data: last } = await supabase.from("design_versions").select("version").eq("design_id", design.id).order("version", { ascending: false }).limit(1).maybeSingle();
      const version = (last?.version ?? 0) + 1;
      const { error: vErr } = await supabase.from("design_versions").insert({
        design_id: design.id, version, prompt: data.prompt, code: out.code,
        metadata: JSON.parse(JSON.stringify({ mode: data.mode, outputType: design.output_type, device: ot.device, direction: out.direction })),
      });
      if (vErr) throw new Error(vErr.message);
      await supabase.from("designs").update({
        status: "ready", current_version: version, error: null,
        title: data.mode === "new" || design.title === "Untitled" ? out.title : design.title,
        updated_at: new Date().toISOString(),
      }).eq("id", design.id);
      await notify("design-ready", context.claims, design.id + "-v" + version, {
        title: data.mode === "new" || design.title === "Untitled" ? out.title : design.title,
        outputType: ot.label, projectId: design.project_id,
        kind: data.mode === "new" ? "design" : data.mode === "variation" ? "variation" : "update",
      });
      return { ok: true as const, version };
    } catch (e) {
      const msg = e instanceof GatewayError || e instanceof Error ? e.message : "Generation failed";
      console.error("generateDesign failed", e);
      await supabase.from("designs").update({
        status: design.current_version > 0 ? "ready" : "failed", error: msg, updated_at: new Date().toISOString(),
      }).eq("id", design.id);
      await notify("design-failed", context.claims, design.id + "-fail-" + Date.now(), {
        title: design.title, outputType: ot.label, projectId: design.project_id,
      });
      return { ok: false as const, error: msg };
    }
  });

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

export const routeRefinement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { prompt: string; designs: { index: number; title: string; type: string }[] }) => d)
  .handler(async ({ data }) => {
    const { routeFollowUp } = await import("./ai/generate.server");
    try {
      return { ok: true as const, indices: await routeFollowUp(data.prompt, data.designs) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Routing failed", indices: [] as number[] };
    }
  });
