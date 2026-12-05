import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { trackPointer } from "./fluid-field";
import fashion from "@/assets/tile_fashion.webp.asset.json";
import finance from "@/assets/tile_finance.webp.asset.json";
import saas from "@/assets/tile_saas.webp.asset.json";
import arch from "@/assets/tile_arch.webp.asset.json";

type Tile = { prompt: string; label: string; tag: string; img: string; alt: string };

// 20 ideas, grouped by artwork. Each visit shows one random idea from each group,
// so the four tiles always look different from each other.
const GROUPS: { img: string; items: Omit<Tile, "img">[] }[] = [
  { img: fashion.url, items: [
    { prompt: "Design a premium fashion storefront.", label: "Fashion storefront", tag: "Luxury · Website", alt: "Luxury fashion storefront design" },
    { prompt: "Design a luxury jewelry e-commerce site.", label: "Jewelry boutique", tag: "Luxury · E-commerce", alt: "Jewelry store design" },
    { prompt: "Create a skincare brand landing page.", label: "Skincare brand", tag: "Beauty · Landing", alt: "Skincare landing page design" },
    { prompt: "Design a sneaker drop product page.", label: "Sneaker drop", tag: "Streetwear · Product", alt: "Sneaker product page design" },
    { prompt: "Build a boutique hotel booking website.", label: "Boutique hotel", tag: "Hospitality · Website", alt: "Hotel website design" },
  ] },
  { img: finance.url, items: [
    { prompt: "Create a beautiful personal finance app.", label: "Personal finance app", tag: "Fintech · Mobile", alt: "Personal finance mobile app design" },
    { prompt: "Design a fitness tracking mobile app.", label: "Fitness tracker", tag: "Health · Mobile", alt: "Fitness app design" },
    { prompt: "Create a meditation and sleep app.", label: "Meditation app", tag: "Wellness · Mobile", alt: "Meditation app design" },
    { prompt: "Design a food delivery mobile app.", label: "Food delivery", tag: "Consumer · Mobile", alt: "Food delivery app design" },
    { prompt: "Build a crypto wallet mobile app.", label: "Crypto wallet", tag: "Web3 · Mobile", alt: "Crypto wallet app design" },
  ] },
  { img: saas.url, items: [
    { prompt: "Build a modern SaaS dashboard.", label: "SaaS dashboard", tag: "B2B · Dashboard", alt: "SaaS analytics dashboard design" },
    { prompt: "Design a developer API analytics console.", label: "API console", tag: "DevTools · Dashboard", alt: "API console design" },
    { prompt: "Create a CRM admin panel for sales teams.", label: "Sales CRM", tag: "B2B · Admin panel", alt: "CRM admin panel design" },
    { prompt: "Design an AI writing assistant web app.", label: "AI writing tool", tag: "AI · Web app", alt: "AI writing app design" },
    { prompt: "Build a project management board like Linear.", label: "Project tracker", tag: "Productivity · Web app", alt: "Project management app design" },
  ] },
  { img: arch.url, items: [
    { prompt: "Design a minimalist architecture portfolio.", label: "Architecture portfolio", tag: "Studio · Portfolio", alt: "Architecture portfolio website design" },
    { prompt: "Create a photographer portfolio website.", label: "Photography portfolio", tag: "Creative · Portfolio", alt: "Photography portfolio design" },
    { prompt: "Design an interior design studio website.", label: "Interior studio", tag: "Studio · Website", alt: "Interior design website" },
    { prompt: "Build a modern art gallery website.", label: "Art gallery", tag: "Culture · Website", alt: "Art gallery website design" },
    { prompt: "Design a real estate listings landing page.", label: "Luxury real estate", tag: "Property · Landing", alt: "Real estate landing design" },
  ] },
];

function pickTiles(): Tile[] {
  return GROUPS.map((g): Tile => ({ ...g.items[Math.floor(Math.random() * g.items.length)]!, img: g.img }))
    .sort(() => Math.random() - 0.5);
}

export function SuggestionTiles({ onPick }: { onPick: (prompt: string) => void }) {
  const [tiles, setTiles] = useState<Tile[] | null>(null);
  useEffect(() => setTiles(pickTiles()), []);
  if (!tiles) return <div className="mt-12 h-px" />;
  return (
    <div className="relative mt-12 grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t, i) => (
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
