import { useId, type Ref } from "react";

export const UPPER_PATH_D = "M 197 60 L 375 60 L 274.53 229.54 A 95 95 0 0 1 193 276 L 69 276 Z";
export const LOWER_PATH_D = "M 285.84 210.46 A 95 95 0 0 1 367.37 164 L 491.37 164 L 363.37 380 L 185.37 380 Z";

/** The full-colour two-ribbon mark (560x440 viewBox) shared by the splash and the logo loader. */
export function LogoMark({ className, ref }: { className?: string; ref?: Ref<SVGSVGElement> }) {
  const raw = useId().replace(/:/g, "");
  const id = (n: string) => `${raw}-${n}`;
  const url = (n: string) => `url(#${id(n)})`;
  return (
    <svg ref={ref} className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 440" role="img" aria-label="Awanc">
      <defs>
        <clipPath id={id("clip-upper")}><path d={UPPER_PATH_D} /></clipPath>
        <clipPath id={id("clip-lower")}><path d={LOWER_PATH_D} /></clipPath>
        <linearGradient id={id("upper-base")} x1="15%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="#09070e" /><stop offset="52%" stopColor="#11091d" /><stop offset="100%" stopColor="#3b0952" />
        </linearGradient>
        <radialGradient id={id("upper-magenta")} cx="262" cy="226" r="158" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f229f5" stopOpacity="1" /><stop offset="28%" stopColor="#c314e8" stopOpacity="0.95" /><stop offset="58%" stopColor="#530a7d" stopOpacity="0.6" /><stop offset="100%" stopColor="#09070e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("upper-blue")} cx="118" cy="284" r="142" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1818ff" stopOpacity="1" /><stop offset="38%" stopColor="#4e10f0" stopOpacity="0.88" /><stop offset="72%" stopColor="#220863" stopOpacity="0.35" /><stop offset="100%" stopColor="#09070e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("upper-vignette")} cx="165" cy="95" r="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#08060c" stopOpacity="0.95" /><stop offset="65%" stopColor="#08060c" stopOpacity="0.45" /><stop offset="100%" stopColor="#08060c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("lower-base")} x1="20%" y1="15%" x2="78%" y2="90%">
          <stop offset="0%" stopColor="#2a0a36" /><stop offset="55%" stopColor="#0f0a16" /><stop offset="100%" stopColor="#09070d" />
        </linearGradient>
        <radialGradient id={id("lower-gold")} cx="484" cy="164" r="205" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffd200" stopOpacity="1" /><stop offset="24%" stopColor="#ff780a" stopOpacity="0.98" /><stop offset="52%" stopColor="#de2148" stopOpacity="0.85" /><stop offset="78%" stopColor="#4e0c4a" stopOpacity="0.4" /><stop offset="100%" stopColor="#09070d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("lower-crimson")} cx="352" cy="186" r="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#eb2d5c" stopOpacity="0.92" /><stop offset="45%" stopColor="#871464" stopOpacity="0.62" /><stop offset="100%" stopColor="#09070d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("lower-shadow")} cx="305" cy="365" r="175" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#09070c" stopOpacity="0.96" /><stop offset="65%" stopColor="#09070c" stopOpacity="0.55" /><stop offset="100%" stopColor="#09070c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="ribbon-upper" clipPath={url("clip-upper")}>
        <rect x="60" y="50" width="330" height="240" fill={url("upper-base")} />
        <g className="glow-drift-cool">
          <rect x="60" y="50" width="330" height="240" fill={url("upper-blue")} />
          <rect x="60" y="50" width="330" height="240" fill={url("upper-magenta")} />
        </g>
        <rect x="60" y="50" width="330" height="240" fill={url("upper-vignette")} />
      </g>
      <g className="ribbon-lower" clipPath={url("clip-lower")}>
        <rect x="175" y="155" width="330" height="240" fill={url("lower-base")} />
        <g className="glow-drift-warm">
          <rect x="175" y="155" width="330" height="240" fill={url("lower-crimson")} />
          <rect x="175" y="155" width="330" height="240" fill={url("lower-gold")} />
        </g>
        <rect x="175" y="155" width="330" height="240" fill={url("lower-shadow")} />
      </g>
    </svg>
  );
}

/**
 * Logo preloader for slow screens: the mark breathes, its ribbons drift apart and back.
 * Fades in only after `delay` so quick loads never flash it.
 */
export function LogoLoader({ delay = 400, className = "", label = "Loading" }: { delay?: number; className?: string; label?: string }) {
  return (
    <div role="status" aria-label={label} className={`logo-loader pointer-events-none flex flex-col items-center justify-center ${className}`} style={{ animationDelay: `${delay}ms` }}>
      <LogoMark className="logo-loader-mark h-auto w-20 overflow-visible sm:w-24" />
    </div>
  );
}
