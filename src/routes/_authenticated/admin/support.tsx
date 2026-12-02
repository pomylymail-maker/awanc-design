import { createFileRoute } from "@tanstack/react-router";
import { SupportInbox } from "@/components/awanc/support-inbox";

export const Route = createFileRoute("/_authenticated/admin/support")({
  head: () => ({ meta: [
    { title: "Support inbox | Awanc Design" },
    { name: "description", content: "Manage and reply to private Awanc Design support requests." },
    { property: "og:title", content: "Support inbox | Awanc Design" },
    { property: "og:description", content: "Manage support requests for your Awanc studio." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SupportPage,
});

function SupportPage() {
  return <section className="max-w-3xl"><h2 className="mb-4 text-lg font-medium">Support inbox</h2><SupportInbox /></section>;
}