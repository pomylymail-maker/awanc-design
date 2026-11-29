import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type ModelMessage, type UserContent } from "ai";
import { transform } from "sucrase";
import { createLovableAiGatewayRunIdFetch } from "./run-id.server";
import { BUILD_PROMPT, DIRECTION_PROMPT, OUTPUT_GUIDES } from "./design-brief.server";
import { LUCIDE_ICONS } from "./lucide-icons.server";
import { ALLOWED_IMPORTS, importsOf } from "../preview-runtime";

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
  if (status === 402) msg = "Your AI credits are used up. Add credits to keep generating.";
  if (status === 429) msg = "Too many requests right now. Please retry in a moment.";
  throw new GatewayError(status, msg);
}

async function run(messages: ModelMessage[], instructions: string, effort: "low" | "medium" | "high") {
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

/* ---------------- parsing, validation and deterministic fixes ---------------- */

const words = (s: string) => s.replace(/Icon$|^Lucide/g, "").split(/(?=[A-Z0-9])/).filter(Boolean);

/** Closest real lucide icon for a name the model invented (e.g. BarChart3 → ChartBar). */
export function closestIcon(name: string): string {
  const want = words(name).map((w) => w.toLowerCase());
  let best = "Circle";
  let score = 0;
  for (const icon of LUCIDE_ICONS) {
    const have = words(icon).map((w) => w.toLowerCase());
    const shared = want.filter((w) => have.includes(w)).length;
    const s = shared ? shared * 10 - Math.abs(have.length - want.length) : 0;
    if (s > score || (s === score && s > 0 && icon.length < best.length)) {
      best = icon;
      score = s;
    }
  }
  return best;
}

const isIcon = (n: string) => LUCIDE_ICONS.has(n) || LUCIDE_ICONS.has(n.replace(/Icon$/, "")) || LUCIDE_ICONS.has(n.replace(/^Lucide/, ""));

/** Rewrites unknown lucide imports to real icons, keeping the local name so the JSX is untouched. */
export function fixIcons(code: string): string {
  return code.replace(/import\s*\{([^}]*)\}\s*from\s*(["'])lucide-react\2/g, (_m, names: string, q: string) => {
    const specs = names
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((spec) => {
        const [orig, alias] = spec.split(/\s+as\s+/).map((s) => s.trim()) as [string, string | undefined];
        if (isIcon(orig)) return spec;
        return `${closestIcon(orig)} as ${alias || orig}`;
      });
    return `import { ${specs.join(", ")} } from ${q}lucide-react${q}`;
  });
}

export function validateCode(code: string): string | null {
  if (!/export\s+default\s+function\s+App\b/.test(code) && !/export\s+default\s+App\b/.test(code))
    return "The file must `export default function App()`.";
  const bad = importsOf(code).find((s) => !ALLOWED_IMPORTS.includes(s));
  if (bad) return `Disallowed import "${bad}". Only react, lucide-react, framer-motion and recharts may be imported.`;
  try {
    transform(code, { transforms: ["jsx"], production: true });
  } catch (e) {
    return `The JSX does not compile: ${e instanceof Error ? e.message : String(e)}.`;
  }
  return null;
}

export function parseDesign(text: string) {
  const title = text.match(/TITLE:\s*(.+)/)?.[1]?.trim().replace(/[*`"]/g, "") || "Untitled design";
  const fenced = text.match(/```(?:jsx|tsx|javascript|js|react)?\s*\n([\s\S]*?)```/)?.[1]?.trim();
  if (!fenced) {
    const open = /```(?:jsx|tsx|javascript|js|react)?\s*\n/.test(text);
    return {
      title,
      code: null as string | null,
      problem: open ? "The file was cut off before the end. Return the COMPLETE file — tighten the code if needed, but finish it." : "No code block was returned.",
    };
  }
  const code = fixIcons(fenced);
  return { title, code, problem: validateCode(code) };
}

function parseDirection(text: string): Record<string, unknown> | null {
  const raw = text.match(/\{[\s\S]*\}/)?.[0];
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/* ---------------- pipeline ---------------- */

export type GenerateInput = {
  prompt: string;
  outputId: string;
  outputLabel: string;
  device: string;
  viewport: string;
  settings: Record<string, string>;
  references: string[];
  previousCode: string | null;
  mode: "new" | "refine" | "variation";
  history: string[];
};

function brief(input: GenerateInput) {
  const s = input.settings as Partial<Record<"theme" | "personality" | "density" | "colors" | "brand", string>>;
  const prefs = [
    s.theme && s.theme !== "auto" ? `Theme: ${s.theme} mode.` : "Theme: choose what fits the brand.",
    s.personality && s.personality !== "auto" ? `Design personality: ${s.personality}.` : "",
    s.density ? `Visual density: ${s.density}.` : "",
    s.colors ? `Colour preferences: ${s.colors}.` : "",
    s.brand ? `Brand guidelines: ${s.brand}` : "",
  ].filter(Boolean).join("\n");
  const guide = OUTPUT_GUIDES[input.outputId] ?? "";
  let task = `OUTPUT TYPE: ${input.outputLabel}\nTARGET DEVICE: ${input.device} (${input.viewport})\nWHAT EXCELLENT LOOKS LIKE FOR THIS TYPE: ${guide}\n${prefs}\n\nBRIEF:\n${input.prompt}`;
  if (input.history.length) task = `Earlier requests in this project, for context:\n- ${input.history.join("\n- ")}\n\n` + task;
  return task;
}

function withReferences(text: string, refs: string[]): UserContent {
  const content: UserContent = [{ type: "text", text }];
  for (const ref of refs.slice(0, 4)) content.push({ type: "image", image: ref });
  if (refs.length) content.push({ type: "text", text: "The attached images are visual references: study their layout, typography, colour and mood, and let them steer the direction." });
  return content;
}

const LAYOUTS = ["asymmetric editorial grid", "full-bleed immersive canvas", "split-screen composition", "bento modular layout", "centered monolithic focus", "dense data-first workspace", "magazine-style layered story", "minimal single-column rhythm"];
const TYPE = ["high-contrast serif display with grotesk body", "geometric sans throughout", "condensed display with humanist body", "monospace accents on neo-grotesk", "soft rounded sans", "classic didone elegance", "brutalist oversized grotesk"];
const MOODS = ["dark and cinematic", "warm paper light", "cool clinical light", "bold saturated brand colour", "muted earthy tones", "monochrome with one vivid accent", "pastel and playful"];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]!;

async function artDirection(input: GenerateInput) {
  let task = brief(input);
  task += `\n\nCREATIVE SEED for this run (commit to it unless the brief clearly contradicts it): layout = ${pick(LAYOUTS)}; typography = ${pick(TYPE)}; mood = ${pick(MOODS)}. Avoid the default safe look of a white page with a centered hero and three cards.`;
  if (input.mode === "variation" && input.previousCode)
    task += `\n\nThis is a VARIATION. Create a direction that is clearly different from the existing one below — different layout composition, typography pairing, palette and signature — while serving the same product.\n\`\`\`jsx\n${input.previousCode.slice(0, 5000)}\n\`\`\``;
  const text = await run([{ role: "user", content: withReferences(task, input.references) }], DIRECTION_PROMPT, "low");
  return { text: text.trim(), spec: parseDirection(text) };
}

export async function generateDesignCode(input: GenerateInput) {
  let direction: { text: string; spec: Record<string, unknown> | null } | null = null;
  if (input.mode !== "refine") {
    try {
      direction = await artDirection(input);
    } catch (e) {
      // Credits, rate limits and config problems stop the job; anything else falls back to a single pass.
      if (e instanceof GatewayError && [401, 402, 403, 429].includes(e.status)) throw e;
      console.error("art direction failed, building without it", e);
    }
  }

  let task = brief(input);
  if (direction) task += `\n\nART DIRECTION — build this precisely (refine details, never abandon it):\n${direction.spec ? JSON.stringify(direction.spec, null, 2) : direction.text}`;
  if (input.mode === "refine" && input.previousCode)
    task += `\n\nThis is a REFINEMENT of the existing design below. Apply the requested change thoroughly and with the same craft, keep the established direction and everything that wasn't asked to change, and return the full updated file.\n\n\`\`\`jsx\n${input.previousCode}\n\`\`\``;

  const messages: ModelMessage[] = [{ role: "user", content: withReferences(task, input.references) }];
  let text = await run(messages, BUILD_PROMPT, "medium");
  let parsed = parseDesign(text);

  for (let attempt = 0; parsed.problem && attempt < 2; attempt++) {
    messages.push({ role: "assistant", content: text });
    messages.push({ role: "user", content: `Your output broke the code contract: ${parsed.problem}\nReturn the complete corrected file now — same design, following the contract exactly.` });
    text = await run(messages, BUILD_PROMPT, "low");
    parsed = parseDesign(text);
  }
  if (parsed.problem || !parsed.code) throw new GatewayError(422, `The design couldn't be completed: ${parsed.problem}`);

  const specName = typeof direction?.spec?.["name"] === "string" ? (direction.spec["name"] as string) : null;
  return { title: parsed.title !== "Untitled design" ? parsed.title : specName ?? parsed.title, code: parsed.code, direction: direction?.spec ?? null };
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
