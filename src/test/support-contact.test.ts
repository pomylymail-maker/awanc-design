import { describe, expect, it } from "vitest";
import { supportEmailLink } from "../lib/support-contact";

describe("helpdesk requests", () => {
  it("addresses the confirmed support mailbox", () => {
    expect(supportEmailLink("Preview is blank", "Page: /studio").split("?")[0]).toBe("mailto:dizzydesk0@outlook.com");
  });
  it("encodes the issue and page details without allowing injected recipients", () => {
    const link = supportEmailLink("Button & animation? cc=someone@example.com", "Page: /studio");
    const query = new URLSearchParams(link.split("?")[1]);
    expect(query.get("body")).toBe("Button & animation? cc=someone@example.com\n\nPage: /studio");
    expect(query.has("cc")).toBe(false);
  });
});