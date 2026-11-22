import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/awanc/workspace";

export const Route = createFileRoute("/_authenticated/p/$projectId")({
  head: () => ({
    meta: [
      { title: "Project — Awanc Design" },
      { name: "description", content: "Your Awanc design conversation and generated interfaces." },
      { property: "og:title", content: "Project — Awanc Design" },
      { property: "og:description", content: "Exceptional design. Just ask." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProjectPage,
});

function ProjectPage() {
  const { projectId } = Route.useParams();
  return <Workspace key={projectId} projectId={projectId} />;
}
