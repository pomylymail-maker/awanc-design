import type { QueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { generateWithConnectionRecovery } from "./generation-client";
import { STAGES } from "./output-types";
import { toast } from "sonner";

export type Job = {
  designId: string;
  projectId: string;
  prompt: string;
  mode: "new" | "refine" | "variation";
  baseVersion: number | null;
  sourceDesignId?: string | undefined;
  settings: Record<string, string>;
  references: string[];
  history: string[];
};

const queue: Job[] = [];
const stages = new Map<string, number>(); // designId -> stage index; -1 queued
let running = false;
let qc: QueryClient | null = null;
const listeners = new Set<() => void>();
let snapshot = new Map(stages);
const emit = () => {
  snapshot = new Map(stages);
  listeners.forEach((l) => l());
};

export function bindRunner(client: QueryClient) {
  qc = client;
}

/** Show designs as queued right away, before their job details are ready. */
export function markQueued(ids: string[]) {
  for (const id of ids) if (!stages.has(id)) stages.set(id, -1);
  emit();
}

export function unmarkQueued(ids: string[]) {
  for (const id of ids) if (stages.get(id) === -1 && !queue.some((j) => j.designId === id)) stages.delete(id);
  emit();
}

export const isDesignBusy = (id: string) => stages.has(id);

export function enqueue(jobs: Job[]) {
  for (const j of jobs) {
    if ((stages.get(j.designId) ?? -1) >= 0 || queue.some((queued) => queued.designId === j.designId)) continue;
    queue.push(j);
    stages.set(j.designId, -1);
  }
  emit();
  void pump();
}

async function pump() {
  if (running) return;
  running = true;
  while (queue.length) {
    const job = queue.shift();
    if (!job) break;
    stages.set(job.designId, 0);
    emit();
    const t = setInterval(() => {
      const s = stages.get(job.designId) ?? 0;
      if (s < STAGES.length - 1) {
        stages.set(job.designId, s + 1);
        emit();
      }
    }, 25000);
    try {
      const res = await generateWithConnectionRecovery(job);
      if (!res.ok) toast.error(res.error, { position: "top-center" });
      else toast.success("Your new design is ready", { position: "top-center" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed", { position: "top-center" });
    } finally {
      clearInterval(t);
      // Refresh first so screens never see a finished job with stale data in between.
      await qc?.invalidateQueries({ queryKey: ["project", job.projectId] });
      stages.delete(job.designId);
      emit();
      void qc?.invalidateQueries({ queryKey: ["projects"] });
      void qc?.invalidateQueries({ queryKey: ["library"] });
    }
  }
  running = false;
}

export function useRunnerStages() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
    () => snapshot,
  );
}
