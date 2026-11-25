import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { trackPointer } from "./fluid-field";

type Tile = { prompt: string; label: string; tag: string; art: ReactNode };

/** Tiny hand-built previews, each in its own visual language, hinting at what Awanc makes. */
const Fashion = (
  <div className="flex h-full gap-2 p-3">
    <div className="flex flex-1 flex-col justify-between">
      <p className="font-display text-[15px] italic leading-none text-foreground">Maison</p>
      <div className="space-y-1"><div className="h-1 w-3/4 rounded-full bg-foreground/15" /><div className="h-1 w-1/2 rounded-full bg-foreground/10" /></div>
      <span className="w-fit rounded-full bg-foreground px-2 py-0.5 text-[8px] tracking-[0.2em] text-background">SHOP</span>
    </div>
    <div className="w-[46%] rounded-md bg-gradient-to-b from-ember/25 via-crimson/15 to-gold/20" />
  </div>
);
const Finance = (
  <div className="flex h-full flex-col gap-2 p-3">
    <div className="rounded-lg bg-foreground p-2 text-background">
      <p className="text-[7px] uppercase tracking-wider opacity-60">Balance</p>
      <p className="font-mono text-[13px] leading-tight">$24,816.40</p>
    </div>
    <div className="flex flex-1 items-end gap-1">
      {[40, 65, 35, 80, 55, 92, 70].map((h, i) => <div key={i} style={{ height: `${Math.round(h * 0.34)}px` }} className={`flex-1 rounded-sm ${i === 5 ? "bg-cobalt" : "bg-cobalt/20"}`} />)}
    </div>
  </div>
);
const Saas = (
  <div className="flex h-full gap-2 p-3">
    <div className="w-[22%] space-y-1.5 border-r pr-2">{[0, 1, 2, 3].map((i) => <div key={i} className={`h-1.5 rounded-full ${i === 1 ? "bg-magenta/70" : "bg-foreground/10"}`} />)}</div>
    <div className="flex flex-1 flex-col gap-1.5">
      <div className="grid grid-cols-3 gap-1">{["12.4k", "98%", "3.1s"].map((v) => <div key={v} className="rounded border bg-background px-1 py-1 font-mono text-[8px] text-foreground">{v}</div>)}</div>
      <svg viewBox="0 0 100 40" className="flex-1 w-full" preserveAspectRatio="none"><path d="M0 32 C15 28 22 12 38 18 S62 30 74 14 S92 6 100 8" fill="none" stroke="var(--magenta)" strokeWidth="1.6" /><path d="M0 32 C15 28 22 12 38 18 S62 30 74 14 S92 6 100 8 V40 H0Z" fill="var(--magenta)" opacity=".08" /></svg>
    </div>
  </div>
);
const Arch = (
  <div className="grid h-full grid-cols-3 grid-rows-2 gap-1 p-3">
    <div className="col-span-2 row-span-2 rounded-sm bg-gradient-to-br from-foreground/80 to-foreground/40" />
    <div className="rounded-sm bg-gold/30" />
    <div className="flex items-end rounded-sm border p-1"><span className="text-[7px] uppercase tracking-[0.18em] text-muted-foreground">No.04</span></div>
  </div>
);

const TILES: Tile[] = [
  { prompt: "Design a premium fashion storefront.", label: "Fashion storefront", tag: "Luxury · Website", art: Fashion },
  { prompt: "Create a beautiful personal finance app.", label: "Personal finance app", tag: "Fintech · Mobile", art: Finance },
  { prompt: "Build a modern SaaS dashboard.", label: "SaaS dashboard", tag: "B2B · Dashboard", art: Saas },
  { prompt: "Design a minimalist architecture portfolio.", label: "Architecture portfolio", tag: "Studio · Portfolio", art: Arch },
];

export function SuggestionTiles({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="relative mt-12 grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map((t, i) => (
        <button
          key={t.prompt}
          onPointerMove={trackPointer}
          onClick={() => onPick(t.prompt + " ")}
          style={{ animationDelay: `${600 + i * 80}ms` }}
          className="ink-hover group animate-rise overflow-hidden rounded-2xl border bg-card/80 text-left shadow-soft backdrop-blur-md transition-[transform,box-shadow,border-color] duration-300 ease-fluid hover:-translate-y-1 hover:border-foreground/15 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="relative m-1.5 aspect-[16/10] overflow-hidden rounded-xl border bg-canvas transition-transform duration-500 ease-fluid group-hover:scale-[1.02]">{t.art}</div>
          <div className="flex items-start justify-between gap-2 px-3.5 pb-3 pt-1.5">
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-foreground">{t.label}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{t.tag}</span>
            </span>
            <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-300 ease-fluid group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
          </div>
        </button>
      ))}
    </div>
  );
}
