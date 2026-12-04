import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, LayoutGrid, Star, Settings, PanelLeft, Menu, MoreHorizontal, Pencil, Trash2, LogOut, Shield, ArrowUpRight, ChevronDown, Layers, X } from "lucide-react";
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
      const user = s.session?.user;
      if (!user) return null;
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      return { id: user.id, email: user.email ?? "", name: data?.display_name ?? user.email?.split("@")[0] ?? "You", avatar: data?.avatar_url ?? null };
    },
  });
}

function SidebarBody({ onNavigate, onCollapse, mobile = false }: { onNavigate?: () => void; onCollapse?: () => void; mobile?: boolean }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const libraryActive = location.pathname === "/library";
  const favoritesActive = libraryActive && location.searchStr.includes("favorites");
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
    if (!profile) return;
    const prev = qc.getQueryData<NonNullable<typeof profile>>(["profile"]);
    if (prev) qc.setQueryData(["profile"], { ...prev, name: displayName || prev.name });
    setSettingsOpen(false);
    const { error } = await supabase.from("profiles").update({ display_name: displayName }).eq("id", profile.id);
    if (error) { if (prev) qc.setQueryData(["profile"], prev); toast.error(error.message); return; }
    void qc.invalidateQueries({ queryKey: ["profile"] });
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const nav = "menu-destination h-12 w-full justify-start gap-3 rounded-lg px-3 text-sm";
  return (
    <div className="studio-menu flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between px-6 pb-6 pt-7">
        <Link to="/studio" onClick={onNavigate} aria-label="Awanc Design studio"><AwancWordmark /></Link>
        {onCollapse && <Button size="icon" variant="ghost" className="size-8 rounded-lg text-muted-foreground" onClick={onCollapse} aria-label={mobile ? "Close menu" : "Collapse sidebar"} title={mobile ? "Close menu" : "Collapse sidebar"}>{mobile ? <X className="size-4" /> : <PanelLeft className="size-4" />}</Button>}
      </div>
      <div className="px-4">
        <Button asChild variant="brand" className="menu-create h-14 w-full justify-start gap-3 rounded-lg px-3"><Link to="/studio" onClick={onNavigate}><span className="grid size-8 place-items-center rounded-md border border-primary-foreground/20 bg-primary-foreground/10"><Plus className="size-4" /></span><span>New Design</span><ArrowUpRight className="ml-auto opacity-60" /></Link></Button>
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search projects" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" className="h-10 rounded-lg border-sidebar-border bg-background/70 pl-10 text-sm shadow-none focus-visible:border-sidebar-ring" />
        </div>
        <nav aria-label="Design library" className="mt-5 space-y-1">
          <Button asChild variant="ghost" className={nav} data-active={libraryActive && !favoritesActive}><Link to="/library" search={{ tab: "saved" }} onClick={onNavigate} aria-current={libraryActive && !favoritesActive ? "page" : undefined}><span className="grid size-8 place-items-center rounded-md bg-cobalt/10 text-cobalt"><LayoutGrid /></span>All designs<ArrowUpRight className="menu-nav-arrow ml-auto text-muted-foreground" /></Link></Button>
          <Button asChild variant="ghost" className={nav} data-active={favoritesActive}><Link to="/library" search={{ tab: "favorites" }} onClick={onNavigate} aria-current={favoritesActive ? "page" : undefined}><span className="grid size-8 place-items-center rounded-md bg-gold/15 text-gold-deep"><Star /></span>Favorites<ArrowUpRight className="menu-nav-arrow ml-auto text-muted-foreground" /></Link></Button>
        </nav>
      </div>
      <div className="mx-6 mb-3 mt-6 flex items-center gap-3 border-t border-sidebar-border pt-5"><h2 className="text-xs font-medium text-muted-foreground">Recent projects</h2><span className="h-px flex-1 bg-sidebar-border" /><span className="text-xs tabular-nums text-muted-foreground">{loadingProjects ? "" : list.length}</span></div>
      <nav aria-label="Recent projects" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 pb-4">
        {loadingProjects && <SidebarListSkeleton />}
        {!loadingProjects && list.length === 0 && <div className="px-3 py-5"><Layers className="mb-3 size-5 text-muted-foreground/60" /><p className="text-sm text-muted-foreground">{q ? "No matching projects" : "No projects yet"}</p></div>}
        {list.map((p) => (
          <div key={p.id} className="menu-project group flex items-center rounded-lg transition-colors hover:bg-sidebar-accent" data-active={params.projectId === p.id}>
            <Link to="/p/$projectId" params={{ projectId: p.id }} onClick={onNavigate} aria-current={params.projectId === p.id ? "page" : undefined} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"><Layers className={`size-4 shrink-0 ${params.projectId === p.id ? "text-crimson" : "text-muted-foreground/60"}`} /><span className="truncate">{p.title}</span></Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="mr-1 size-8 shrink-0 rounded-md text-muted-foreground md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 data-[state=open]:opacity-100" aria-label={`Actions for ${p.title}`} title="Project actions"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { setRenaming(p); setName(p.title); }}><Pencil />Rename</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={() => remove(p)}><Trash2 />Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-auto min-h-16 w-full justify-start gap-3 rounded-lg border border-sidebar-border bg-background/70 p-3 text-left" aria-label="Account menu">
              {!profile ? <Bone className="size-8 rounded-full" /> : profile.avatar ? <img src={profile.avatar} alt="" className="size-8 rounded-full" /> : <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-medium uppercase">{profile.name?.[0] ?? "·"}</span>}
              {!profile ? <span className="flex-1 space-y-1.5"><Bone className="h-2.5 w-1/2" /><Bone className="h-2 w-3/4" /></span> : <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{profile.name}</span><span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{profile.email}</span></span>}
              <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
            </Button>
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
      <aside className={`hidden shrink-0 overflow-hidden border-r border-sidebar-border transition-[width] duration-200 ease-out motion-reduce:transition-none md:block ${collapsed ? "w-0 border-r-0" : "w-72"}`}>
        <div className="h-full w-72"><SidebarBody onCollapse={() => setCollapsed(true)} /></div>
      </aside>
      <Sheet open={mobile} onOpenChange={setMobile}>
        <SheetContent side="left" className="w-[304px] max-w-[calc(100vw-24px)] p-0 [&>button]:hidden data-[state=open]:duration-200 data-[state=closed]:duration-200"><SheetTitle className="sr-only">Menu</SheetTitle><SidebarBody mobile onCollapse={() => setMobile(false)} onNavigate={() => setMobile(false)} /></SheetContent>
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
