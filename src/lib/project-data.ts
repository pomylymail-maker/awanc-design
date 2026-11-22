import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Project = Tables<"projects">;
export type Message = Tables<"messages">;
export type Design = Tables<"designs">;
export type Version = Tables<"design_versions">;

export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: async () => {
    const { data, error } = await supabase.from("projects").select("*").order("updated_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const projectQuery = (id: string) =>
  queryOptions({
    queryKey: ["project", id],
    queryFn: async () => {
      const [p, m, d] = await Promise.all([
        supabase.from("projects").select("*").eq("id", id).maybeSingle(),
        supabase.from("messages").select("*").eq("project_id", id).order("created_at"),
        supabase.from("designs").select("*").eq("project_id", id).order("created_at").order("position"),
      ]);
      if (p.error) throw p.error;
      if (m.error) throw m.error;
      if (d.error) throw d.error;
      const ids = (d.data ?? []).map((x) => x.id);
      const v = ids.length
        ? await supabase.from("design_versions").select("*").in("design_id", ids).order("version")
        : { data: [] as Version[], error: null };
      if (v.error) throw v.error;
      return { project: p.data, messages: m.data ?? [], designs: d.data ?? [], versions: v.data ?? [] };
    },
  });

export const libraryQuery = queryOptions({
  queryKey: ["library"],
  queryFn: async () => {
    const { data, error } = await supabase.from("designs").select("*").or("saved.eq.true,favorite.eq.true").order("updated_at", { ascending: false });
    if (error) throw error;
    const ids = data.map((d) => d.id);
    const v = ids.length ? await supabase.from("design_versions").select("*").in("design_id", ids) : { data: [] as Version[] };
    return { designs: data, versions: v.data ?? [] };
  },
});

export function versionFor(versions: Version[], d: Design) {
  return versions.find((v) => v.design_id === d.id && v.version === d.current_version) ?? null;
}
