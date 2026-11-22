import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ShellSkeleton } from "@/components/awanc/skeletons";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Awanc Design — Exceptional design. Just ask." },
      { name: "description", content: "Describe an interface and Awanc designs it — real, working UI and code for every format you need." },
      { property: "og:title", content: "Awanc Design" },
      { property: "og:description", content: "Exceptional design. Just ask." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: ShellSkeleton,
  pendingMs: 0,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    throw redirect({ to: data.session ? "/studio" : "/auth" });
  },
});
