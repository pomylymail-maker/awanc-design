import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";

vi.mock("@/lib/generation-client", () => ({ generateWithConnectionRecovery: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { generateWithConnectionRecovery as generateDesign } from "@/lib/generation-client";
import { toast } from "sonner";
import { bindRunner, enqueue, isDesignBusy, type Job } from "@/lib/runner";

afterEach(() => vi.clearAllMocks());

describe("generation feedback", () => {
  it("does not start another job when the same design is clicked repeatedly", async () => {
    const qc = new QueryClient();
    bindRunner(qc);
    let finish: ((value: { ok: true; version: number }) => void) | undefined;
    vi.mocked(generateDesign).mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const job: Job = { designId: "repeat-click", projectId: "project", prompt: "Change the layout", mode: "refine", baseVersion: 1, settings: {}, references: [], history: [] };
    enqueue([job]);
    enqueue([job, job]);
    expect(isDesignBusy("repeat-click")).toBe(true);
    expect(generateDesign).toHaveBeenCalledTimes(1);
    finish?.({ ok: true, version: 2 });
    await vi.waitFor(() => expect(isDesignBusy("repeat-click")).toBe(false));
    expect(generateDesign).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledOnce();
  });
});