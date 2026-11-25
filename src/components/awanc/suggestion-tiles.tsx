import { ArrowUpRight } from "lucide-react";
import { trackPointer } from "./fluid-field";
import fashion from "@/assets/tile_fashion.webp.asset.json";
import finance from "@/assets/tile_finance.webp.asset.json";
import saas from "@/assets/tile_saas.webp.asset.json";
import arch from "@/assets/tile_arch.webp.asset.json";

type Tile = { prompt: string; label: string; tag: string; img: string; alt: string };

const TILES: Tile[] = [
  { prompt: "Design a premium fashion storefront.", label: "Fashion storefront", tag: "Luxury · Website", img: fashion.url, alt: "Luxury fashion storefront design" },
  { prompt: "Create a beautiful personal finance app.", label: "Personal finance app", tag: "Fintech · Mobile", img: finance.url, alt: "Personal finance mobile app design" },
  { prompt: "Build a modern SaaS dashboard.", label: "SaaS dashboard", tag: "B2B · Dashboard", img: saas.url, alt: "SaaS analytics dashboard design" },
  { prompt: "Design a minimalist architecture portfolio.", label: "Architecture portfolio", tag: "Studio · Portfolio", img: arch.url, alt: "Architecture portfolio website design" },
];

export function SuggestionTiles({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="relative mt-12 grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      {TILES.map((t, i) => (
        <button
          key={t.prompt}
          onPointerMove={trackPointer}
          onClick={() => onPick(t.prompt + " ")}
          onContextMenu={(e) => e.preventDefault()}
          style={{ animationDelay: `${600 + i * 80}ms`, WebkitTouchCallout: "none" }}
          className="ink-hover group animate-rise select-none overflow-hidden rounded-2xl border bg-card/80 text-left shadow-soft backdrop-blur-md transition-[transform,box-shadow,border-color] duration-300 ease-fluid hover:-translate-y-1 hover:border-foreground/15 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="relative m-1.5 aspect-[16/10] overflow-hidden rounded-xl border bg-canvas">
            <img
              src={t.img}
              alt={t.alt}
              loading="lazy"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
              className="pointer-events-none h-full w-full select-none object-cover transition-transform duration-500 ease-fluid group-hover:scale-[1.04]"
            />
          </div>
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
