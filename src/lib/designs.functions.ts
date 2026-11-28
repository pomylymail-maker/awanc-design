import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

import { generationSchema as genSchema } from "./generation-request";

export const generateDesign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof genSchema>) => genSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { runGeneration } = await import("./generate-job.server");
    return runGeneration(context.supabase, context.claims, data);
  });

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
