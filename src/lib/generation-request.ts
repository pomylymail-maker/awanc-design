import { z } from "zod";

export const generationSchema = z.object({
  designId: z.string().uuid(),
  prompt: z.string().min(1).max(8000),
  mode: z.enum(["new", "refine", "variation"]),
  baseVersion: z.number().int().nullable(),
  sourceDesignId: z.string().uuid().optional(),
  settings: z.record(z.string(), z.string()),
  references: z.array(z.string().max(3_000_000)).max(4),
  history: z.array(z.string().max(2000)).max(10),
});

export type GenerationRequest = z.infer<typeof generationSchema>;

/** Persist the attempt, including its source, so Retry repeats the request rather than inventing one. */
export function savedAttempt(request: GenerationRequest) {
  return JSON.stringify({ request });
}

export function retryAttempt(stage: string | null, designId: string): GenerationRequest | null {
  try {
    const parsed = generationSchema.safeParse(JSON.parse(stage ?? "null")?.request);
    return parsed.success && parsed.data.designId === designId ? parsed.data : null;
  } catch { return null; }
}