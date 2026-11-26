import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const schema = z.object({
  designId: z.string().uuid(),
  prompt: z.string().min(1).max(8000),
  mode: z.enum(["new", "refine", "variation"]),
  baseVersion: z.number().int().nullable(),
  settings: z.record(z.string()),
  references: z.array(z.string().max(3_000_000)).max(4),
  history: z.array(z.string().max(2000)).max(10),
});

// Long generations stream a heartbeat so proxies and phones never drop the connection mid-way.
export const Route = createFileRoute("/api/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
        const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!token || token.split(".").length !== 3 || !url || !key) return new Response("Unauthorized", { status: 401 });
        const supabase = createClient<Database>(url, key, {
          global: {
            headers: { Authorization: `Bearer ${token}` },
            fetch: (input, init) => {
              const h = new Headers(init?.headers);
              h.set("apikey", key);
              return fetch(input, { ...init, headers: h });
            },
          },
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
        });
        const { data: claims, error } = await supabase.auth.getClaims(token);
        if (error || !claims?.claims?.sub) return new Response("Unauthorized", { status: 401 });
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Bad request", { status: 400 });

        const { runGeneration } = await import("@/lib/generate-job.server");
        const enc = new TextEncoder();
        const stream = new ReadableStream({
          async start(ctrl) {
            ctrl.enqueue(enc.encode(" \n"));
            const beat = setInterval(() => { try { ctrl.enqueue(enc.encode(" \n")); } catch { /* closed */ } }, 10_000);
            let result: unknown;
            try { result = await runGeneration(supabase, claims.claims, parsed.data); }
            catch (e) { result = { ok: false, error: e instanceof Error ? e.message : "Generation failed" }; }
            clearInterval(beat);
            try { ctrl.enqueue(enc.encode(JSON.stringify(result) + "\n")); ctrl.close(); } catch { /* client left */ }
          },
        });
        return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store", "x-accel-buffering": "no" } });
      },
    },
  },
});
