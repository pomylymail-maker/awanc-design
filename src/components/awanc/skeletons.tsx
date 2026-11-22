import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Device } from "@/lib/output-types";
import { AwancWordmark } from "./logo";
import { LogoLoader } from "./logo-mark";

type On = boolean | "ghost";
const delay = (d: number) => ({ "--d": `${d}ms` }) as CSSProperties;

/** A single shimmering placeholder block. */
export function Bone({ className, d = 0 }: { className?: string; d?: number }) {
  return <div aria-hidden className={cn("skeleton rounded-md", className)} style={delay(d)} />;
}

function Group({ on, d = 0, className, children }: { on: On; d?: number; className?: string; children: ReactNode }) {
  return <div data-on={String(on)} style={delay(d)} className={cn("sk-reveal", className)}>{children}</div>;
}

export type SkeletonKind = "site" | "dashboard" | "mobile";
export function skeletonKind(id: string, device: Device): SkeletonKind {
  if (device === "mobile") return "mobile";
  if (["dashboard", "admin", "saas", "webapp"].includes(id)) return "dashboard";
  return "site";
}

/**
 * A wireframe of the interface being made. Each generation stage brings the next layer into
 * focus (stage -1 = queued, everything faint; a large stage = fully assembled).
 */
export function InterfaceSkeleton({ kind, stage = 99 }: { kind: SkeletonKind; stage?: number }) {
  const on = (i: number): On => (stage >= i ? true : "ghost");
  if (kind === "mobile") {
    return (
      <div className="flex h-full flex-col gap-[5%] p-[7%]">
        <Group on={on(0)} className="flex items-center justify-between"><Bone className="h-2 w-8" /><Bone className="h-2 w-10" /></Group>
        <Group on={on(0)} d={80} className="flex items-center justify-between"><Bone className="h-4 w-1/2" /><Bone className="size-7 rounded-full" /></Group>
        <Group on={on(1)} className="h-[28%]"><Bone className="h-full rounded-2xl" /></Group>
        <Group on={on(2)} className="flex gap-2">{[0, 1, 2].map((i) => <Bone key={i} d={i * 90} className="h-6 flex-1 rounded-full" />)}</Group>
        <Group on={on(2)} d={100} className="grid flex-1 grid-cols-2 gap-2.5">{[0, 1].map((i) => <div key={i} className="flex flex-col gap-1.5"><Bone d={i * 120} className="flex-1 rounded-xl" /><Bone className="h-2 w-3/4" /><Bone className="h-2 w-1/2" /></div>)}</Group>
        <Group on={on(3)} className="space-y-2">{[0, 1].map((i) => <div key={i} className="flex items-center gap-2.5"><Bone className="size-8 rounded-lg" /><div className="flex-1 space-y-1.5"><Bone className="h-2 w-2/3" /><Bone className="h-2 w-1/3" /></div></div>)}</Group>
        <Group on={on(4)} className="flex justify-around border-t pt-3">{[0, 1, 2, 3].map((i) => <Bone key={i} d={i * 60} className="size-5 rounded-full" />)}</Group>
      </div>
    );
  }
  if (kind === "dashboard") {
    return (
      <div className="flex h-full gap-[3%] p-[4%]">
        <Group on={on(0)} className="flex w-[18%] flex-col gap-3 border-r pr-[3%]">
          <Bone className="h-3 w-3/4" />
          <div className="mt-2 space-y-2.5">{[0, 1, 2, 3, 4].map((i) => <Bone key={i} d={i * 70} className="h-2" />)}</div>
        </Group>
        <div className="flex min-w-0 flex-1 flex-col gap-[4%]">
          <Group on={on(1)} className="flex items-center justify-between"><Bone className="h-4 w-1/3" /><div className="flex gap-2"><Bone className="h-6 w-16 rounded-full" /><Bone className="size-6 rounded-full" /></div></Group>
          <Group on={on(2)} className="grid h-[20%] grid-cols-4 gap-2.5">{[0, 1, 2, 3].map((i) => <Bone key={i} d={i * 90} className="h-full rounded-xl" />)}</Group>
          <Group on={on(3)} className="grid flex-1 grid-cols-3 gap-2.5"><Bone className="col-span-2 h-full rounded-xl" /><Bone d={150} className="h-full rounded-xl" /></Group>
          <Group on={on(4)} className="space-y-2">{[0, 1, 2].map((i) => <Bone key={i} d={i * 80} className="h-2.5" />)}</Group>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col gap-[5%] p-[5%]">
      <Group on={on(0)} className="flex items-center gap-3">
        <Bone className="h-3 w-16" /><div className="flex-1" />
        {[0, 1, 2].map((i) => <Bone key={i} d={i * 70} className="hidden h-2 w-10 sm:block" />)}
        <Bone className="h-6 w-16 rounded-full" />
      </Group>
      <div className="grid flex-1 grid-cols-5 gap-[4%]">
        <Group on={on(1)} className="col-span-3 flex flex-col justify-center gap-2.5">
          <Bone className="h-[14%] max-h-7 w-[88%]" /><Bone d={90} className="h-[14%] max-h-7 w-[62%]" />
          <Bone d={160} className="mt-2 h-2 w-[72%]" /><Bone d={200} className="h-2 w-[54%]" />
          <div className="mt-3 flex gap-2"><Bone className="h-7 w-24 rounded-full" /><Bone d={120} className="h-7 w-20 rounded-full" /></div>
        </Group>
        <Group on={on(1)} d={160} className="col-span-2"><Bone className="h-full rounded-2xl" /></Group>
      </div>
      <Group on={on(2)} className="grid h-[24%] grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => <div key={i} className="flex flex-col gap-1.5"><Bone d={i * 110} className="flex-1 rounded-xl" /><Bone className="h-2 w-2/3" /></div>)}
      </Group>
      <Group on={on(3)} className="flex items-center gap-3"><Bone className="h-2 w-1/4" /><div className="flex-1" /><Bone className="h-2 w-12" /><Bone className="h-2 w-12" /></Group>
    </div>
  );
}

/** Placeholder for a design card while its data loads. */
export function CardSkeleton({ d = 0, kind = "site" }: { d?: number; kind?: SkeletonKind }) {
  return (
    <div className="animate-rise overflow-hidden rounded-2xl border bg-card shadow-soft" style={{ animationDelay: `${d}ms` }}>
      <div className="space-y-2 px-4 py-3.5"><Bone d={d} className="h-3 w-2/5" /><Bone d={d + 60} className="h-2 w-1/4" /></div>
      <div className="relative aspect-[4/3] border-t bg-canvas"><InterfaceSkeleton kind={kind} /></div>
    </div>
  );
}

/** The logo preloader, appearing over a skeleton only once a load is taking a while. */
export function SlowLoader({ delay = 600 }: { delay?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <div className="absolute inset-0 animate-rise bg-background/70 backdrop-blur-[2px]" style={{ animationDelay: `${delay}ms` }} />
      <LogoLoader delay={delay} className="relative" />
    </div>
  );
}

/** A project conversation while it loads. */
export function WorkspaceSkeleton() {
  return (
    <div className="relative mx-auto min-h-[70vh] w-full max-w-6xl space-y-6 px-4 pb-56 pt-8 sm:px-8" aria-busy="true" aria-label="Loading project">
      <div className="flex justify-end"><Bone className="h-12 w-[min(22rem,75%)] rounded-2xl rounded-br-md" /></div>
      <div className="grid gap-5 md:grid-cols-2"><CardSkeleton /><CardSkeleton d={140} kind="dashboard" /></div>
      <SlowLoader />
    </div>
  );
}

export function SidebarListSkeleton() {
  return (
    <div className="space-y-1 px-2.5 py-1" aria-hidden>
      {[82, 64, 74, 52, 68, 44].map((w, i) => <div key={i} className="py-2"><Bone d={i * 80} className="h-2.5" /></div>)}
    </div>
  );
}

/** Full app placeholder shown while the studio opens. */
export function ShellSkeleton() {
  return (
    <div className="flex h-dvh overflow-hidden bg-background" aria-busy="true" aria-label="Loading Awanc">
      <aside className="hidden w-[264px] shrink-0 flex-col border-r bg-sidebar md:flex">
        <div className="px-4 pb-3 pt-4"><AwancWordmark /></div>
        <div className="space-y-2.5 px-3">
          <Bone className="h-9 rounded-lg" /><Bone d={80} className="h-9 rounded-lg" />
          <div className="space-y-3 px-2.5 pt-3"><Bone className="h-2.5 w-3/5" /><Bone className="h-2.5 w-2/5" /></div>
        </div>
        <div className="px-3 pt-6"><SidebarListSkeleton /></div>
        <div className="mt-auto flex items-center gap-2.5 border-t p-4"><Bone className="size-8 rounded-full" /><div className="flex-1 space-y-1.5"><Bone className="h-2.5 w-1/2" /><Bone className="h-2 w-3/4" /></div></div>
      </aside>
      <main className="relative flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex w-full max-w-2xl flex-col items-center gap-4 pb-40">
          <Bone className="h-12 w-[min(34rem,90%)] rounded-xl" />
          <Bone d={120} className="h-3.5 w-[min(20rem,70%)]" />
          <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <Bone key={i} d={200 + i * 70} className="h-12 rounded-xl" />)}</div>
        </div>
        <div className="absolute inset-x-3 bottom-6 mx-auto max-w-3xl sm:inset-x-8"><Bone className="h-[108px] rounded-[22px]" /></div>
        <SlowLoader />
      </main>
    </div>
  );
}
