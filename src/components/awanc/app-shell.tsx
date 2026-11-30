import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Bookmark, Star, Settings, PanelLeft, Menu, MoreHorizontal, Pencil, Trash2, LogOut, Shield } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { projectsQuery, type Project } from "@/lib/project-data";
import { AwancMark, AwancWordmark } from "./logo";
import { Bone, SidebarListSkeleton } from "./skeletons";
import { HelpDesk } from "./help-desk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data: s } = await supabase.auth.getSession();
      const user = s.session!.user;
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      return { id: user.id, email: user.email ?? "", name: data?.display_name ?? user.email?.split("@")[0] ?? "You", avatar: data?.avatar_url ?? null };
    },
  });
}

function SidebarBody({ onNavigate, onCollapse }: { onNavigate?: () => void; onCollapse?: () => void }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { projectId?: string };
  const { data: projects = [], isPending: loadingProjects } = useQuery(projectsQuery);
  const { data: profile } = useProfile();
  const [q, setQ] = useState("");
  const [renaming, setRenaming] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { data: isAdmin } = useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return false;
      return !!(await supabase.rpc("has_role", { _user_id: s.session.user.id, _role: "admin" })).data;
    },
  });
  const [displayName, setDisplayName] = useState("");
  const list = projects.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));

  async function rename() {
    if (!renaming) return;
    const target = renaming;
    const title = name.trim() || "Untitled design";
    const prev = qc.getQueryData<Project[]>(["projects"]);
    qc.setQueryData<Project[]>(["projects"], (l) => l?.map((x) => (x.id === target.id ? { ...x, title } : x)));
    setRenaming(null);
    const { error } = await supabase.from("projects").update({ title }).eq("id", target.id);
    if (error) { qc.setQueryData(["projects"], prev); toast.error(error.message); return; }
    void qc.invalidateQueries({ queryKey: ["projects"] });
    void qc.invalidateQueries({ queryKey: ["project", target.id] });
  }
  async function remove(p: Project) {
    const prev = qc.getQueryData<Project[]>(["projects"]);
    qc.setQueryData<Project[]>(["projects"], (l) => l?.filter((x) => x.id !== p.id));
    if (params.projectId === p.id) navigate({ to: "/studio" });
    const { error } = await supabase.from("projects").delete().eq("id", p.id);
    if (error) { qc.setQueryData(["projects"], prev); toast.error(error.message); return; }
    void qc.invalidateQueries({ queryKey: ["projects"] });
  }
  async function saveProfile() {
    const prev = qc.getQueryData<NonNullable<typeof profile>>(["profile"]);
    if (prev) qc.setQueryData(["profile"], { ...prev, name: displayName || prev.name });
    setSettingsOpen(false);
    const { error } = await supabase.from("profiles").update({ display_name: displayName }).eq("id", profile!.id);
    if (error) { if (prev) qc.setQueryData(["profile"], prev); toast.error(error.message); return; }
    void qc.invalidateQueries({ queryKey: ["profile"] });
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const nav = "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground transition-colors duration-300 ease-fluid hover:bg-sidebar-accent hover:text-foreground";
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <Link to="/studio" onClick={onNavigate}><AwancWordmark /></Link>
        {onCollapse && <Button size="icon" variant="ghost" className="size-8" onClick={onCollapse} aria-label="Collapse sidebar"><PanelLeft className="size-4" /></Button>}
      </div>
      <div className="space-y-1 px-3">
        <Button asChild variant="brand" className="w-full justify-start gap-2 rounded-lg"><Link to="/studio" onClick={onNavigate}><Plus className="size-4" />New Design</Link></Button>
        <div className="relative pt-2">
          <Search className="absolute left-2.5 top-1/2 mt-1 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" className="h-9 border-transparent bg-sidebar-accent/60 pl-8 text-sm shadow-none" />
        </div>
        <div className="pt-2">
          <Link to="/library" search={{ tab: "saved" }} onClick={onNavigate} className={nav}><Bookmark className="size-4" />All designs</Link>
          <Link to="/library" search={{ tab: "favorites" }} onClick={onNavigate} className={nav}><Star className="size-4" />Favorites</Link>
        </div>
      </div>
      <p className="px-5 pb-1 pt-5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">Recent</p>
      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3">
        {loadingProjects && <SidebarListSkeleton />}
        {!loadingProjects && list.length === 0 && <p className="px-2.5 py-2 text-xs text-muted-foreground">{q ? "No matches" : "No projects yet"}</p>}
        {list.map((p) => (
          <div key={p.id} className={`group flex items-center rounded-lg transition-colors hover:bg-sidebar-accent ${params.projectId === p.id ? "bg-sidebar-accent text-foreground" : "text-muted-foreground"}`}>
            <Link to="/p/$projectId" params={{ projectId: p.id }} onClick={onNavigate} className="min-w-0 flex-1 truncate px-2.5 py-2 text-sm">{p.title}</Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><button className="mr-1 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100" aria-label="Project actions"><MoreHorizontal className="size-4" /></button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { setRenaming(p); setName(p.title); }}><Pencil />Rename</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={() => remove(p)}><Trash2 />Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </nav>
      <div className="border-t p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left hover:bg-sidebar-accent">
              {!profile ? <Bone className="size-8 rounded-full" /> : profile.avatar ? <img src={profile.avatar} alt="" className="size-8 rounded-full" /> : <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-medium uppercase">{profile.name?.[0] ?? "·"}</span>}
              {!profile ? <span className="flex-1 space-y-1.5"><Bone className="h-2.5 w-1/2" /><Bone className="h-2 w-3/4" /></span> : <span className="min-w-0 flex-1"><span className="block truncate text-sm">{profile.name}</span><span className="block truncate text-xs text-muted-foreground">{profile.email}</span></span>}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={() => { setDisplayName(profile?.name ?? ""); setSettingsOpen(true); }}><Settings />Settings</DropdownMenuItem>
            {isAdmin && <DropdownMenuItem asChild><Link to="/admin" onClick={onNavigate}><Shield />Admin</Link></DropdownMenuItem>}
            <DropdownMenuItem onClick={signOut}><LogOut />Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={!!renaming} onOpenChange={(o) => !o && setRenaming(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Rename project</DialogTitle></DialogHeader>
          <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && rename()} />
          <DialogFooter><Button onClick={rename}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Settings</DialogTitle></DialogHeader>
          <label className="text-sm text-muted-foreground">Display name</label>
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <p className="text-xs text-muted-foreground">Signed in as {profile?.email}</p>
          <DialogFooter><Button onClick={saveProfile}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <aside className={`hidden shrink-0 overflow-hidden border-r transition-[width] duration-300 ease-out md:block ${collapsed ? "w-0 border-r-0" : "w-[264px]"}`}>
        <div className="h-full w-[264px]"><SidebarBody onCollapse={() => setCollapsed(true)} /></div>
      </aside>
      <Sheet open={mobile} onOpenChange={setMobile}>
        <SheetContent side="left" className="w-[280px] p-0"><SheetTitle className="sr-only">Menu</SheetTitle><SidebarBody onNavigate={() => setMobile(false)} /></SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 px-3 py-2">
          <Button size="icon" variant="ghost" className="md:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Menu className="size-4" /></Button>
          <Button size="icon" variant="ghost" className={`hidden ${collapsed ? "md:inline-flex" : ""}`} onClick={() => setCollapsed(false)} aria-label="Open sidebar"><PanelLeft className="size-4" /></Button>
          <Link to="/studio" className="md:hidden"><AwancMark className="h-6 w-auto" /></Link>
          <div className="ml-auto"><HelpDesk /></div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
