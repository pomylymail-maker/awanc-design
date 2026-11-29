import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useState } from "react";
import { libraryQuery, versionFor, type Design } from "@/lib/project-data";
import { useRunnerStages } from "@/lib/runner";
import { DesignCard } from "@/components/awanc/design-card";
import { DesignViewer } from "@/components/awanc/design-viewer";
import { CardSkeleton, SlowLoader } from "@/components/awanc/skeletons";

export const Route = createFileRoute("/_authenticated/library")({
  validateSearch: z.object({ tab: z.enum(["saved", "favorites"]).default("saved") }),
  head: () => ({
    meta: [
      { title: "Library | Awanc Design" },
      { name: "description", content: "Your saved and favorite Awanc designs." },
      { property: "og:title", content: "Library | Awanc Design" },
      { property: "og:description", content: "Saved and favorite designs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Library,
});

function Library() {
  const { tab } = Route.useSearch();
  const { data, isPending } = useQuery(libraryQuery);
  const [open, setOpen] = useState<Design | null>(null);
  const stages = useRunnerStages();
  const list = (data?.designs ?? []).filter((d) => (tab === "saved" ? true : d.favorite));
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-medium tracking-tight">Library</h1>
      <div className="mt-5 flex gap-1 rounded-full border bg-card p-1 text-sm w-fit">
        {(["saved", "favorites"] as const).map((t) => (
          <Link key={t} to="/library" search={{ tab: t }} className={`rounded-full px-4 py-1.5 transition-colors ${tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t === "saved" ? "All designs" : "Favorites"}</Link>
        ))}
      </div>
      {isPending ? (
        <div className="relative mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <CardSkeleton key={i} d={i * 110} kind={i === 1 ? "dashboard" : "site"} />)}<SlowLoader /></div>
      ) : list.length === 0 ? (
        <p className="mt-16 text-sm text-muted-foreground">{tab === "favorites" ? "No favorites yet. Tap the star on any design." : "Your designs appear here automatically."}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => (
            <DesignCard key={d.id} design={d} version={versionFor(data?.versions ?? [], d)} stage={stages.get(d.id)} onOpen={() => setOpen(d)} />
          ))}
        </div>
      )}
      {open && <DesignViewer key={open.id} design={open} versions={(data?.versions ?? []).filter((v) => v.design_id === open.id)} onClose={() => setOpen(null)} />}
    </div>
  );
}
