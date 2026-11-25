import { describe, expect, it } from "vitest";
import { inferOutputTypes } from "@/lib/output-types";
describe("inferOutputTypes", () => {
  it("button prompt makes buttons", () => expect(inferOutputTypes("Generate a glossy button")).toEqual(["buttons"]));
  it("animation prompt makes animations", () => expect(inferOutputTypes("an animation of a loading logo")).toEqual(["animations"]));
  it("mobile wording makes an app", () => expect(inferOutputTypes("A meditation app for iOS")).toEqual(["app"]));
  it("plain idea falls back to website", () => expect(inferOutputTypes("A bakery in Paris")).toEqual(["website"]));
});
