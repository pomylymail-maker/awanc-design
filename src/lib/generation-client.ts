import { supabase } from "@/integrations/supabase/client";
import type { GenerationRequest } from "./generation-request";

type Outcome = { ok: true; version: number } | { ok: false; error: string };

export function readOutcome(text: string): Outcome {
  const value: unknown = JSON.parse(text.trim());
  if (value && typeof value === "object" && "ok" in value) {
    if (value.ok === true && "version" in value && typeof value.version === "number") return { ok: true, version: value.version };
    if (value.ok === false && "error" in value && typeof value.error === "string") return { ok: false, error: value.error };
  }
  throw new Error("The connection ended before a result arrived.");
}

/** No automatic inference replay: a lost connection checks the stored result instead. */
export async function generateWithConnectionRecovery(request: GenerationRequest): Promise<Outcome> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Please sign in again to continue.");
  try {
    const response = await fetch("/api/generate", {
      method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${data.session.access_token}` },
      body: JSON.stringify(request),
    });
    if (response.status === 401) return { ok: false, error: "Please sign in again to continue." };
    if (!response.ok) throw new Error("The connection to generation was interrupted.");
    return readOutcome(await response.text());
  } catch {
    // The server may still be finishing and saving. Keep the job locked while checking, never create another design.
    for (let attempt = 0; attempt < 90; attempt++) {
      const { data: design } = await supabase.from("designs").select("status,error,current_version").eq("id", request.designId).maybeSingle();
      if (design?.error) return { ok: false, error: design.error };
      if (design?.status === "ready" && design.current_version > (request.baseVersion ?? 0) && !request.sourceDesignId)
        return { ok: true, version: design.current_version };
      if (design?.status === "ready" && request.sourceDesignId && design.current_version > 0)
        return { ok: true, version: design.current_version };
      if (design?.status === "failed") return { ok: false, error: "This attempt did not finish. Your previous design is unchanged." };
      if (attempt === 89) break;
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
    return { ok: false, error: "Connection lost. Reopen this design to check its result before retrying; no new design was created." };
  }
}