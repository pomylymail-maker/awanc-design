import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/awanc/workspace";

export const Route = createFileRoute("/_authenticated/studio")({
  head: () => ({
    meta: [
      { title: "New design — Awanc Design" },
      { name: "description", content: "What will we design today? Describe it and Awanc builds it." },
      { property: "og:title", content: "New design — Awanc Design" },
      { property: "og:description", content: "From a single idea to an extraordinary interface." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <Workspace projectId={null} />,
});
