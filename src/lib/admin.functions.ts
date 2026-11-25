import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type AdminUser = {
  id: string; email: string | null; name: string | null; avatar: string | null;
  provider: string; createdAt: string; lastSignInAt: string | null; confirmed: boolean;
  isAdmin: boolean; projects: number; designs: number;
};

export const listUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminUser[]> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const users = [];
    for (let page = 1; page < 50; page++) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw new Error(error.message);
      users.push(...data.users);
      if (data.users.length < 1000) break;
    }
    const [{ data: profiles }, { data: roles }, { data: projects }, { data: designs }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, display_name, avatar_url"),
      supabaseAdmin.from("user_roles").select("user_id, role"),
      supabaseAdmin.from("projects").select("user_id"),
      supabaseAdmin.from("designs").select("user_id"),
    ]);
    const count = (rows: { user_id: string }[] | null) => {
      const m = new Map<string, number>();
      for (const r of rows ?? []) m.set(r.user_id, (m.get(r.user_id) ?? 0) + 1);
      return m;
    };
    const pc = count(projects), dc = count(designs);
    return users.map((u) => {
      const p = profiles?.find((x) => x.id === u.id);
      return {
        id: u.id, email: u.email ?? null,
        name: p?.display_name ?? null, avatar: p?.avatar_url ?? null,
        provider: String(u.app_metadata?.["provider"] ?? "email"),
        createdAt: u.created_at, lastSignInAt: u.last_sign_in_at ?? null,
        confirmed: !!u.email_confirmed_at,
        isAdmin: !!roles?.some((r) => r.user_id === u.id && r.role === "admin"),
        projects: pc.get(u.id) ?? 0, designs: dc.get(u.id) ?? 0,
      };
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });
