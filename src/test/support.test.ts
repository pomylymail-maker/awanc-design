import { describe, expect, it } from "vitest";
import { supportRequestSchema } from "../lib/support";

describe("in-app support", () => {
  it("rejects empty requests", () => {
    expect(supportRequestSchema.safeParse({ subject: " ", message: " " }).success).toBe(false);
  });
  it("accepts a request without an email address", () => {
    expect(supportRequestSchema.parse({ subject: "Preview", message: "My preview is blank" })).toEqual({ subject: "Preview", message: "My preview is blank" });
  });
});