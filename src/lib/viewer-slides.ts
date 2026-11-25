import type { Design, Version } from "./project-data";

type Slide =
  | { key: string; kind: "version"; design: Design; version: Version }
  | { key: string; kind: "pending"; design: Design; stage: number; label: string }
  | { key: string; kind: "failed"; design: Design; message: string };

/** Every version of this design and its variations, in order, plus a live slide for anything still being made. */
export function buildSlides(family: Design[], versions: Version[], stages: Map<string, number>): Slide[] {
  const out: Slide[] = [];
  for (const d of family) {
    const vs = versions.filter((v) => v.design_id === d.id).sort((a, b) => a.version - b.version);
    for (const v of vs) out.push({ key: `${d.id}:v${v.version}`, kind: "version", design: d, version: v });
    const st = stages.get(d.id);
    if (st !== undefined) {
      const label = vs.length ? "New version in the making" : d.title.endsWith("Variation") ? "Variation in the making" : "Design in the making";
      out.push({ key: `${d.id}:pending`, kind: "pending", design: d, stage: st, label });
    } else if (!vs.length || d.error || d.status === "failed" || d.status === "queued" || d.status === "generating") {
      const interrupted = d.status === "queued" || d.status === "generating";
      out.push({ key: `${d.id}:failed`, kind: "failed", design: d, message: interrupted ? "This update was interrupted." : d.error || "This design couldn't be generated." });
    }
  }
  return out;
}

