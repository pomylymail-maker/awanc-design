import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/studio" });
  },
  head: () => ({ meta: [{ title: "Admin | Awanc Design" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const tab = "rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground";
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">
      <h1 className="font-display text-3xl italic">Admin</h1>
      <nav className="mt-5 inline-flex gap-1 rounded-xl border bg-secondary/50 p-1">
        <Link to="/admin" activeOptions={{ exact: true }} className={tab} activeProps={{ className: "bg-background text-foreground shadow-sm" }}>Users</Link>
        <Link to="/admin/signups" className={tab} activeProps={{ className: "bg-background text-foreground shadow-sm" }}>Signups</Link>
        <Link to="/admin/support" className={tab} activeProps={{ className: "bg-background text-foreground shadow-sm" }}>Support</Link>
      </nav>
      <div className="mt-6"><Outlet /></div>
    </div>
  );
}
