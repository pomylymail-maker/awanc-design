import { describe, expect, it } from "vitest";
import { buildSlides } from "@/lib/viewer-slides";
import type { Design, Version } from "@/lib/project-data";

const original: Design = {
  id: "original", project_id: "project", message_id: "message", user_id: "user",
  title: "Website", output_type: "website", status: "ready", current_version: 1,
  error: null, stage: null, saved: true, favorite: false, position: 0,
  created_at: "2026-11-24", updated_at: "2026-11-24",
};
const version: Version = {
  id: "version", design_id: original.id, user_id: "user", version: 1,
  code: "original code", prompt: "original prompt", metadata: {}, created_at: "2026-11-24",
};

describe("enlarged design progress", () => {
  it("keeps the previous design before the new variation in the making", () => {
    const variation = { ...original, id: "variation", current_version: 0, saved: false, status: "queued" };
    const slides = buildSlides([original, variation], [version], new Map([[variation.id, -1]]));
    expect(slides.map((s) => [s.design.id, s.kind])).toEqual([["original", "version"], ["variation", "pending"]]);
    expect(slides[0]?.kind === "version" && slides[0].version.code).toBe("original code");
  });
  it("replaces the pending variation with its completed preview", () => {
    const variation = { ...original, id: "variation" };
    const slides = buildSlides([original, variation], [version, { ...version, id: "variation-v1", design_id: "variation", code: "new code" }], new Map());
    expect(slides.map((s) => s.key)).toEqual(["original:v1", "variation:v1"]);
    expect(slides[1]?.kind === "version" && slides[1].version.code).toBe("new code");
  });
  it("keeps a failed update visible without replacing the previous design", () => {
    const slides = buildSlides([{ ...original, error: "Generation failed" }], [version], new Map());
    expect(slides.map((s) => s.kind)).toEqual(["version", "failed"]);
    expect(slides[1]?.kind === "failed" && slides[1].message).toBe("Generation failed");
    expect(version.code).toBe("original code");
  });
});