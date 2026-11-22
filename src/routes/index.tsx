import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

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
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    throw redirect({ to: data.user ? "/studio" : "/auth" });
  },
});
