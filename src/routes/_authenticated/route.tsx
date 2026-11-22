import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/awanc/app-shell";
import { ShellSkeleton } from "@/components/awanc/skeletons";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  pendingComponent: ShellSkeleton,
  pendingMs: 0,
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
