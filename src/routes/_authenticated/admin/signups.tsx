import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/signups")({
  head: () => ({ meta: [
    { title: "Signups | Awanc Design" },
    { name: "description", content: "Manage new account registration for Awanc Design." },
    { property: "og:title", content: "Signups | Awanc Design" },
    { property: "og:description", content: "Manage new account registration for Awanc Design." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SignupsPage,
});

function SignupsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["app-settings"],
    queryFn: async () => (await supabase.from("app_settings").select("signups_blocked").single()).data,
  });
  const blocked = !!data?.signups_blocked;
  const toggle = async (v: boolean) => {
    qc.setQueryData(["app-settings"], { signups_blocked: v });
    const { error } = await supabase.from("app_settings").update({ signups_blocked: v, updated_at: new Date().toISOString() }).eq("id", true);
    if (error) { qc.setQueryData(["app-settings"], { signups_blocked: !v }); toast.error("Couldn't save. Try again."); return; }
    toast.success(v ? "New signups are blocked" : "New signups are open");
  };
  return (
    <div className="max-w-xl rounded-xl border p-6">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h2 className="text-lg font-medium">Block new signups</h2>
          <p className="mt-1 text-sm text-muted-foreground">When on, no new accounts can be created by email or Google. Existing users can still sign in.</p>
        </div>
        <Switch checked={blocked} onCheckedChange={toggle} disabled={!data} aria-label="Block new signups" />
      </div>
      <p className={`mt-5 inline-flex rounded-full px-2.5 py-1 text-xs ${blocked ? "bg-destructive/10 text-destructive" : "bg-secondary"}`}>{blocked ? "Signups blocked" : "Signups open"}</p>
    </div>
  );
}
