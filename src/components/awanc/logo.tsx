import { useId } from "react";

/** Awanc brand mark — brand artwork, so its colors are fixed by design. */
export function AwancMark({ className = "h-6 w-auto" }: { className?: string }) {
  const u = useId().replace(/:/g, "");
  const id = (n: string) => `${n}-${u}`;
  const url = (n: string) => `url(#${id(n)})`;
  return (
    <svg viewBox="60 50 440 340" className={className} role="img" aria-label="Awanc">
      <defs>
        <clipPath id={id("cu")}><path d="M 197 60 L 375 60 L 274.53 229.54 A 95 95 0 0 1 193 276 L 69 276 Z" /></clipPath>
        <clipPath id={id("cl")}><path d="M 285.84 210.46 A 95 95 0 0 1 367.37 164 L 491.37 164 L 363.37 380 L 185.37 380 Z" /></clipPath>
        <linearGradient id={id("ub")} x1="15%" y1="10%" x2="88%" y2="90%"><stop offset="0%" stopColor="#09070e" /><stop offset="52%" stopColor="#11091d" /><stop offset="100%" stopColor="#3b0952" /></linearGradient>
        <radialGradient id={id("um")} cx="262" cy="226" r="158" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#f229f5" /><stop offset="28%" stopColor="#c314e8" stopOpacity="0.95" /><stop offset="58%" stopColor="#530a7d" stopOpacity="0.6" /><stop offset="100%" stopColor="#09070e" stopOpacity="0" /></radialGradient>
        <radialGradient id={id("ubl")} cx="118" cy="284" r="142" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#1818ff" /><stop offset="38%" stopColor="#4e10f0" stopOpacity="0.88" /><stop offset="72%" stopColor="#220863" stopOpacity="0.35" /><stop offset="100%" stopColor="#09070e" stopOpacity="0" /></radialGradient>
        <radialGradient id={id("uv")} cx="165" cy="95" r="155" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#08060c" stopOpacity="0.95" /><stop offset="65%" stopColor="#08060c" stopOpacity="0.45" /><stop offset="100%" stopColor="#08060c" stopOpacity="0" /></radialGradient>
        <linearGradient id={id("lb")} x1="20%" y1="15%" x2="78%" y2="90%"><stop offset="0%" stopColor="#2a0a36" /><stop offset="55%" stopColor="#0f0a16" /><stop offset="100%" stopColor="#09070d" /></linearGradient>
        <radialGradient id={id("lg")} cx="484" cy="164" r="205" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#ffd200" /><stop offset="24%" stopColor="#ff780a" stopOpacity="0.98" /><stop offset="52%" stopColor="#de2148" stopOpacity="0.85" /><stop offset="78%" stopColor="#4e0c4a" stopOpacity="0.4" /><stop offset="100%" stopColor="#09070d" stopOpacity="0" /></radialGradient>
        <radialGradient id={id("lc")} cx="352" cy="186" r="145" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#eb2d5c" stopOpacity="0.92" /><stop offset="45%" stopColor="#871464" stopOpacity="0.62" /><stop offset="100%" stopColor="#09070d" stopOpacity="0" /></radialGradient>
        <radialGradient id={id("ls")} cx="305" cy="365" r="175" gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#09070c" stopOpacity="0.96" /><stop offset="65%" stopColor="#09070c" stopOpacity="0.55" /><stop offset="100%" stopColor="#09070c" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath={url("cu")}>
        {["ub", "ubl", "um", "uv"].map((g) => <rect key={g} x="60" y="50" width="330" height="240" fill={url(g)} />)}
      </g>
      <g clipPath={url("cl")}>
        {["lb", "lc", "lg", "ls"].map((g) => <rect key={g} x="175" y="155" width="330" height="240" fill={url(g)} />)}
      </g>
    </svg>
  );
}

export function AwancWordmark() {
  return (
    <span className="flex items-center gap-2">
      <AwancMark className="h-7 w-auto" />
      <span className="font-display text-[22px] italic leading-none tracking-tight">design</span>
    </span>
  );
}
