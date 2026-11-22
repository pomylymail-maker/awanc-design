import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/awanc/app-shell";
import { ShellSkeleton } from "@/components/awanc/skeletons";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Local session read (no network round trip); the database still enforces access on every query.
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
    return { user: data.session.user };
  },
  pendingComponent: ShellSkeleton,
  pendingMs: 0,
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
