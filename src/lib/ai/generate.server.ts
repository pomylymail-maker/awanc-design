import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type ModelMessage, type UserContent } from "ai";
import { createLovableAiGatewayRunIdFetch } from "./run-id.server";
import { DESIGN_SYSTEM_PROMPT } from "./design-brief.server";

const GATEWAY = "https://ai.gateway.lovable.dev/v1";

export class GatewayError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function provider() {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new GatewayError(401, "AI is not configured yet (missing LOVABLE_API_KEY).");
  const runId = createLovableAiGatewayRunIdFetch();
  return createOpenAI({
    baseURL: GATEWAY,
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runId.fetch,
  });
}

function model() {
  return process.env["AWANC_MODEL"] || "openai/gpt-6-astra";
}

function mapError(e: unknown): never {
  const anyE = e as { statusCode?: number; status?: number; message?: string; responseBody?: string };
  const status = anyE?.statusCode ?? anyE?.status ?? 500;
  let msg = anyE?.message || "Generation failed";
  try {
    const body = anyE?.responseBody ? JSON.parse(anyE.responseBody) : null;
    msg = body?.message || body?.error?.message || msg;
  } catch {}
  if (status === 402) msg = msg || "AI credits are used up. Add credits to keep generating.";
  if (status === 429) msg = "Too many requests right now. Please retry in a moment.";
  throw new GatewayError(status, msg);
}

async function run(messages: ModelMessage[], instructions: string, effort: "low" | "medium") {
  try {
    const result = streamText({
      model: provider().responses(model()),
      instructions,
      messages,
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: effort,
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
    });
    let text = "";
    for await (const part of result.fullStream) {
      if (part.type === "text-delta") text += part.text;
      if (part.type === "error") mapError(part.error);
    }
    return text;
  } catch (e) {
    if (e instanceof GatewayError) throw e;
    mapError(e);
  }
}

export function parseDesign(text: string) {
  const title = text.match(/TITLE:\s*(.+)/)?.[1]?.trim().replace(/[*`"]/g, "") || "Untitled design";
  const code = text.match(/```(?:jsx|tsx|javascript|js)?\s*\n([\s\S]*?)```/)?.[1]?.trim();
  if (!code) return { title, code: null as string | null, problem: "No code block was returned." };
  if (!/export\s+default\s+function\s+App/.test(code) && !/export\s+default\s+App/.test(code))
    return { title, code, problem: "The file must `export default function App()`." };
  const badImport = code.match(/import[^;]*from\s+["'](?!react["'])([^"']+)["']/);
  if (badImport) return { title, code, problem: `Disallowed import "${badImport[1]}". Only "react" may be imported.` };
  return { title, code, problem: null as string | null };
}

export type GenerateInput = {
  prompt: string;
  outputLabel: string;
  device: string;
  viewport: string;
  settings: Record<string, string>;
  references: string[];
  previousCode: string | null;
  mode: "new" | "refine" | "variation";
  history: string[];
};

export async function generateDesignCode(input: GenerateInput) {
  const s = input.settings as Partial<Record<"theme" | "personality" | "density" | "colors" | "brand", string>>;
  const prefs = [
    s.theme && s.theme !== "auto" ? `Theme: ${s.theme} mode.` : "Theme: choose what fits the brand.",
    s.personality && s.personality !== "auto" ? `Design personality: ${s.personality}.` : "",
    s.density ? `Visual density: ${s.density}.` : "",
    s.colors ? `Color preferences: ${s.colors}.` : "",
    s.brand ? `Brand guidelines: ${s.brand}` : "",
  ].filter(Boolean).join("\n");

  let task = `OUTPUT TYPE: ${input.outputLabel}\nTARGET DEVICE: ${input.device} (${input.viewport})\n${prefs}\n\nBRIEF:\n${input.prompt}`;
  if (input.history.length) task = `Earlier requests in this project, for context:\n- ${input.history.join("\n- ")}\n\n` + task;
  if (input.mode === "refine" && input.previousCode)
    task += `\n\nThis is a REFINEMENT of the existing design below. Apply the requested change faithfully, keep what wasn't asked to change, and return the full updated file.\n\n\`\`\`jsx\n${input.previousCode}\n\`\`\``;
  if (input.mode === "variation" && input.previousCode)
    task += `\n\nCreate a VARIATION: a meaningfully different visual direction (new layout composition, typography pairing and palette) for the same product — not a recolor. Previous direction for reference (do not copy):\n\`\`\`jsx\n${input.previousCode.slice(0, 6000)}\n\`\`\``;

  const content: UserContent = [{ type: "text", text: task }];
  for (const ref of input.references.slice(0, 4)) content.push({ type: "image", image: ref });
  if (input.references.length) content.push({ type: "text", text: "Use the attached images as visual references." });

  const messages: ModelMessage[] = [{ role: "user", content }];
  let text = await run(messages, DESIGN_SYSTEM_PROMPT, "medium");
  let parsed = parseDesign(text);
  if (parsed.problem) {
    // One repair pass.
    messages.push({ role: "assistant", content: text });
    messages.push({ role: "user", content: `Your output broke the code contract: ${parsed.problem} Return the complete corrected file now, following the contract exactly.` });
    text = await run(messages, DESIGN_SYSTEM_PROMPT, "low");
    parsed = parseDesign(text);
    if (parsed.problem || !parsed.code) throw new GatewayError(422, `The design couldn't be completed: ${parsed.problem}`);
  }
  return { title: parsed.title, code: parsed.code! };
}

export async function routeFollowUp(prompt: string, designs: { index: number; title: string; type: string }[]) {
  const list = designs.map((d) => `${d.index}: "${d.title}" (${d.type})`).join("\n");
  const text = await run(
    [{ role: "user", content: `Existing designs:\n${list}\n\nUser message: "${prompt}"\n\nWhich existing designs should be updated? Reply with ONLY a comma-separated list of indices, or ALL, or NONE if the user is asking for brand-new designs.` }],
    "You route design refinement requests to the right designs. Answer tersely.",
    "low",
  );
  const t = text.trim().toUpperCase();
  if (t.includes("NONE")) return [];
  if (t.includes("ALL")) return designs.map((d) => d.index);
  return Array.from(new Set((t.match(/\d+/g) ?? []).map(Number))).filter((n) => designs.some((d) => d.index === n));
}
