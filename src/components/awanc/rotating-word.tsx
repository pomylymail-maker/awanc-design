import { useEffect, useRef, useState } from "react";

export type RotatingWordSpec = {
  text: string;
  /** Colour + type treatment, always from design tokens. */
  className: string;
  anim: "ink" | "mask" | "letters" | "roll" | "bloom" | "type" | "tilt" | "wipe";
};

const ANIM: Record<RotatingWordSpec["anim"], string> = {
  ink: "rw-ink",
  mask: "rw-mask",
  letters: "rw-letter",
  roll: "rw-roll",
  bloom: "rw-bloom",
  type: "rw-type",
  tilt: "rw-tilt",
  wipe: "rw-wipe",
};

/** Per-letter arrivals animate each glyph instead of the whole word. */
const SPLIT: RotatingWordSpec["anim"][] = ["letters", "type"];

export const ROTATING_WORDS: RotatingWordSpec[] = [
  { text: "Exceptional", className: "text-brand", anim: "ink" },
  { text: "Bold", className: "text-cobalt font-semibold uppercase tracking-[0.06em]", anim: "mask" },
  { text: "Refined", className: "font-display text-crimson text-[1.06em] font-normal italic", anim: "letters" },
  { text: "Effortless", className: "font-display text-foreground text-[1.06em] font-normal italic", anim: "roll" },
  { text: "Cinematic", className: "text-ember", anim: "bloom" },
  { text: "Precise", className: "text-magenta", anim: "type" },
  { text: "Untamed", className: "font-display text-magenta text-[1.06em] font-normal italic", anim: "tilt" },
  { text: "Luminous", className: "text-gold-deep", anim: "wipe" },
];

function body(spec: RotatingWordSpec) {
  if (!SPLIT.includes(spec.anim)) return spec.text;
  const step = spec.anim === "letters" ? 46 : 28;
  return [...spec.text].map((ch, i) => (
    <span key={i} className={ANIM[spec.anim]} style={{ animationDelay: `${i * step}ms` }}>
      {ch === " " ? "\u00a0" : ch}
    </span>
  ));
}

/**
 * One headline word that keeps changing: every word arrives with its own motion
 * and colour, and the words after it glide instead of jumping because the slot
 * width is measured per word and transitioned.
 */
export function RotatingWord({
  words = ROTATING_WORDS,
  hold = 2500,
  className = "",
}: {
  words?: RotatingWordSpec[];
  hold?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [widths, setWidths] = useState<number[]>([]);
  const measureRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef(0);

  // Natural width of every word, so the slot can resize instead of snapping.
  useEffect(() => {
    const layer = measureRef.current;
    if (!layer) return;
    const read = () => {
      const next = Array.from(layer.children).map((el) => Math.ceil((el as HTMLElement).getBoundingClientRect().width));
      setWidths((cur) => (cur.length === next.length && cur.every((v, i) => v === next[i]) ? cur : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(layer);
    window.addEventListener("resize", read);
    document.fonts?.ready.then(read).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [words]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % words.length);
    }, hold);
    return () => window.clearInterval(t);
  }, [hold, words.length]);

  // Keep the outgoing word on screen just long enough to animate away.
  useEffect(() => {
    const from = prevRef.current;
    if (from === index) return;
    prevRef.current = index;
    setLeaving(from);
    const t = window.setTimeout(() => setLeaving(null), 470);
    return () => window.clearTimeout(t);
  }, [index]);

  const active = words[index];
  const out = leaving === null || leaving === index ? null : words[leaving];
  const width = widths[index];
  if (!active) return null;
  // +5px keeps a steady breathing gap before the word that follows the slot.
  const slotStyle = width ? { width: `${width + 5}px` } : undefined;

  return (
    <span aria-hidden className={`relative inline-block ${className}`}>
      <span className="block whitespace-nowrap transition-[width] duration-[900ms] ease-fluid" style={slotStyle}>
        <span
          key={index}
          className={`inline-block whitespace-nowrap ${SPLIT.includes(active.anim) ? "" : ANIM[active.anim]} ${active.className}`}
        >
          {body(active)}
        </span>
      </span>
      {out && (
        <span
          className="pointer-events-none absolute -top-[0.25em] left-0 overflow-hidden pb-[0.25em] pt-[0.25em] transition-[width] duration-[900ms] ease-fluid"
          style={slotStyle}
        >
          <span className={`rw-out inline-block whitespace-nowrap ${out.className}`}>{body(out)}</span>
        </span>
      )}
      <span ref={measureRef} aria-hidden className="invisible pointer-events-none absolute left-0 top-0 inline-block whitespace-nowrap">
        {words.map((w, i) => (
          <span key={i} className={`inline-block whitespace-nowrap ${w.className}`}>
            {body(w)}
          </span>
        ))}
      </span>
    </span>
  );
}
