import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { listUsers } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [
    { title: "Users | Awanc Design" },
    { name: "description", content: "Manage Awanc Design users and account information." },
    { property: "og:title", content: "Users | Awanc Design" },
    { property: "og:description", content: "Manage Awanc Design users and account information." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: UsersPage,
});

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Never");

function UsersPage() {
  const fetchUsers = useServerFn(listUsers);
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-users"], queryFn: () => fetchUsers() });
  const [q, setQ] = useState("");
  const rows = useMemo(() => (data ?? []).filter((u) => `${u.email} ${u.name}`.toLowerCase().includes(q.toLowerCase())), [data, q]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{data ? `${data.length} users` : "Loading users…"}</p>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="pl-9" />
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-secondary/50 text-left text-xs text-muted-foreground">
            <tr>{["User", "Sign-in", "Joined", "Last active", "Projects", "Designs", "Status"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {isLoading && Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="h-4 w-1/2 animate-pulse rounded bg-secondary" /></td></tr>)}
            {rows.map((u) => (
              <tr key={u.id} className="hover:bg-secondary/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {u.avatar ? <img src={u.avatar} alt="" className="size-8 rounded-full" /> : <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs uppercase">{(u.name ?? u.email ?? "?")[0]}</span>}
                    <div className="min-w-0"><div className="truncate font-medium">{u.name ?? "—"}</div><div className="truncate text-xs text-muted-foreground">{u.email}</div></div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize">{u.provider}</td>
                <td className="px-4 py-3 text-muted-foreground">{fmt(u.createdAt)}</td>
                <td className="px-4 py-3 text-muted-foreground">{fmt(u.lastSignInAt)}</td>
                <td className="px-4 py-3 tabular-nums">{u.projects}</td>
                <td className="px-4 py-3 tabular-nums">{u.designs}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {u.isAdmin && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">Admin</span>}
                    <span className={`rounded-full px-2 py-0.5 text-xs ${u.confirmed ? "bg-secondary" : "bg-destructive/10 text-destructive"}`}>{u.confirmed ? "Verified" : "Unverified"}</span>
                  </div>
                </td>
              </tr>
            ))}
            {data && rows.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">No users found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
