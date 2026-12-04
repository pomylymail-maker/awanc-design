import { describe, expect, it } from "vitest";
import { generationSchema, retryAttempt, savedAttempt } from "@/lib/generation-request";

const id = "11111111-1111-4111-8111-111111111111";
describe("retry", () => {
  it("preserves string settings with the patched validator", () => {
    const request = { designId: id, prompt: "Glossy pill button", mode: "new", baseVersion: null, settings: { theme: "dark", personality: "expressive" }, references: [], history: [] };
    expect(generationSchema.parse(request).settings).toEqual({ theme: "dark", personality: "expressive" });
  });
  it("rejects non-string settings with the patched validator", () => {
    const request = { designId: id, prompt: "Glossy pill button", mode: "new", baseVersion: null, settings: { theme: 42 }, references: [], history: [] };
    expect(generationSchema.safeParse(request).success).toBe(false);
  });
  it("repeats the exact saved request for the same design", () => {
    const req = { designId: id, prompt: "Glossy pill button", mode: "variation" as const, baseVersion: 2, sourceDesignId: "22222222-2222-4222-8222-222222222222", settings: {}, references: [], history: [] };
    expect(retryAttempt(savedAttempt(req), id)).toEqual(req);
  });
  it("ignores a saved request that belongs to another design", () => {
    const req = { designId: id, prompt: "x", mode: "new" as const, baseVersion: null, settings: {}, references: [], history: [] };
    expect(retryAttempt(savedAttempt(req), "33333333-3333-4333-8333-333333333333")).toBeNull();
  });
});
