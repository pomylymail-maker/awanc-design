import { useEffect, useRef, useState } from "react";

/**
 * Opening splash: a full-screen fluid of the logo's colours condenses into the two ribbons,
 * hands off to the crisp logo, the ribbons glide apart, and the page is revealed.
 * Plays once per browser session (see the inline head script in __root).
 */
export const SPLASH_KEY = "awanc-splash-seen";

const UPPER_PATH_D = "M 197 60 L 375 60 L 274.53 229.54 A 95 95 0 0 1 193 276 L 69 276 Z";
const LOWER_PATH_D = "M 285.84 210.46 A 95 95 0 0 1 367.37 164 L 491.37 164 L 363.37 380 L 185.37 380 Z";

type Plume = {
  startX: number; startY: number; orbitX: number; orbitY: number; freq: number; phase: number;
  startR: number; targetX: number; targetY: number; targetR: number; stops: [number, string][];
};

const PLUMES: Plume[] = [
  { startX: 0.34, startY: 0.38, orbitX: 0.1, orbitY: 0.09, freq: 1.7, phase: 0.2, startR: 0.42, targetX: 240, targetY: 165, targetR: 215,
    stops: [[0, "rgba(68, 10, 98, 0.88)"], [0.52, "rgba(22, 8, 38, 0.72)"], [1, "rgba(8, 6, 12, 0)"]] },
  { startX: 0.2, startY: 0.68, orbitX: 0.11, orbitY: 0.1, freq: 2.1, phase: 1.1, startR: 0.38, targetX: 118, targetY: 284, targetR: 150,
    stops: [[0, "rgba(24, 24, 255, 1)"], [0.36, "rgba(78, 16, 240, 0.88)"], [0.7, "rgba(34, 8, 99, 0.36)"], [1, "rgba(8, 6, 12, 0)"]] },
  { startX: 0.45, startY: 0.46, orbitX: 0.12, orbitY: 0.11, freq: 2.4, phase: 2.4, startR: 0.36, targetX: 262, targetY: 226, targetR: 162,
    stops: [[0, "rgba(242, 41, 245, 1)"], [0.3, "rgba(195, 20, 232, 0.92)"], [0.62, "rgba(83, 10, 125, 0.52)"], [1, "rgba(8, 6, 12, 0)"]] },
  { startX: 0.56, startY: 0.54, orbitX: 0.12, orbitY: 0.1, freq: 2.0, phase: 3.7, startR: 0.36, targetX: 352, targetY: 186, targetR: 152,
    stops: [[0, "rgba(235, 45, 92, 0.96)"], [0.45, "rgba(135, 20, 100, 0.62)"], [1, "rgba(8, 6, 12, 0)"]] },
  { startX: 0.8, startY: 0.32, orbitX: 0.11, orbitY: 0.11, freq: 1.9, phase: 4.8, startR: 0.4, targetX: 484, targetY: 164, targetR: 205,
    stops: [[0, "rgba(255, 210, 0, 1)"], [0.24, "rgba(255, 120, 10, 0.98)"], [0.52, "rgba(222, 33, 72, 0.82)"], [0.78, "rgba(78, 12, 74, 0.36)"], [1, "rgba(8, 6, 12, 0)"]] },
  { startX: 0.14, startY: 0.14, orbitX: 0.08, orbitY: 0.08, freq: 1.5, phase: 1.9, startR: 0.62, targetX: 165, targetY: 95, targetR: 168,
    stops: [[0, "rgba(7, 5, 11, 1)"], [0.55, "rgba(8, 6, 12, 0.92)"], [0.82, "rgba(8, 6, 12, 0.45)"], [1, "rgba(8, 6, 12, 0)"]] },
  { startX: 0.62, startY: 0.88, orbitX: 0.09, orbitY: 0.08, freq: 1.4, phase: 3.1, startR: 0.64, targetX: 305, targetY: 365, targetR: 185,
    stops: [[0, "rgba(7, 5, 11, 1)"], [0.56, "rgba(9, 7, 12, 0.94)"], [0.82, "rgba(9, 7, 12, 0.48)"], [1, "rgba(9, 7, 12, 0)"]] },
];

const VB_W = 560, VB_CX = 280, VB_CY = 220;
const FLOW_HOLD_MS = 480, CONDENSE_DURATION_MS = 1480, HANDOFF_START_MS = 1780, HANDOFF_END_MS = 2280, EXIT_START_MS = 2320;
const EXIT_DURATION_MS = 880, REVEAL_MS = 600;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function Splash() {
  const [phase, setPhase] = useState<"playing" | "revealing" | "done">("playing");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(SPLASH_KEY) === "1"; sessionStorage.setItem(SPLASH_KEY, "1"); } catch { /* storage blocked */ }
    if (seen) { setPhase("done"); return; }

    const canvas = canvasRef.current;
    const svgEl = svgRef.current;
    if (!canvas || !svgEl) { setPhase("done"); return; }

    const timers: number[] = [];
    let rafId: number | null = null;
    const finish = (exitAt: number) => {
      timers.push(window.setTimeout(() => setPhase("revealing"), exitAt));
      timers.push(window.setTimeout(() => setPhase("done"), exitAt + REVEAL_MS));
    };

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      svgEl.classList.add("is-settled");
      canvas.style.opacity = "0";
      finish(900);
      return () => timers.forEach(clearTimeout);
    }

    const ctx = canvas.getContext("2d");
    const fluidCanvas = document.createElement("canvas");
    const fluidCtx = fluidCanvas.getContext("2d");
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    if (!ctx || !fluidCtx || !maskCtx) {
      svgEl.classList.add("is-settled");
      finish(1200);
      return () => timers.forEach(clearTimeout);
    }

    const upperPath = new Path2D(UPPER_PATH_D);
    const lowerPath = new Path2D(LOWER_PATH_D);
    let width = 0, height = 0, dpr = 1, startTime = 0, handoffTriggered = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      [canvas!, fluidCanvas, maskCanvas].forEach((c) => {
        c.width = Math.max(1, Math.floor(width * dpr));
        c.height = Math.max(1, Math.floor(height * dpr));
      });
    }

    function drawFluidField(tSec: number, convergeP: number, logoRect: DOMRect, logoScale: number) {
      const f = fluidCtx!;
      const maxDim = Math.max(width, height);
      f.setTransform(dpr, 0, 0, dpr, 0, 0);
      f.globalCompositeOperation = "source-over";
      f.fillStyle = "#07050b";
      f.fillRect(0, 0, width, height);
      for (const p of PLUMES) {
        const driftX = Math.sin(tSec * p.freq + p.phase) * p.orbitX * width;
        const driftY = Math.cos(tSec * (p.freq * 0.85) + p.phase * 1.3) * p.orbitY * height;
        const freeX = p.startX * width + driftX;
        const freeY = p.startY * height + driftY;
        const freeR = p.startR * maxDim * (1 + 0.06 * Math.sin(tSec * 2.2 + p.phase));
        const tgtX = logoRect.left + p.targetX * logoScale;
        const tgtY = logoRect.top + p.targetY * logoScale;
        const tgtR = p.targetR * logoScale;
        const swirlStrength = Math.sin(convergeP * Math.PI) * 0.14 * maxDim * (1 - convergeP * 0.65);
        const swirlAngle = p.phase + convergeP * 2.2;
        const cx = lerp(freeX, tgtX, convergeP) + Math.cos(swirlAngle) * swirlStrength * 0.35;
        const cy = lerp(freeY, tgtY, convergeP) + Math.sin(swirlAngle) * swirlStrength * 0.35;
        const r = Math.max(4, lerp(freeR, tgtR, convergeP));
        const grad = f.createRadialGradient(cx, cy, 0, cx, cy, r);
        for (const [o, c] of p.stops) grad.addColorStop(o, c);
        f.fillStyle = grad;
        f.beginPath();
        f.arc(cx, cy, r, 0, Math.PI * 2);
        f.fill();
      }
      const waveAlpha = (1 - convergeP) * 0.1;
      if (waveAlpha > 0.005) {
        const waveX = width * (0.25 + 0.5 * Math.sin(tSec * 1.4));
        const waveGrad = f.createLinearGradient(waveX - maxDim * 0.35, 0, waveX + maxDim * 0.35, height);
        waveGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        waveGrad.addColorStop(0.5, `rgba(255, 210, 245, ${waveAlpha.toFixed(3)})`);
        waveGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        f.fillStyle = waveGrad;
        f.fillRect(0, 0, width, height);
      }
    }

    function drawContractingMask(condenseP: number, logoRect: DOMRect, logoScale: number) {
      const m = maskCtx!;
      const centerX = logoRect.left + VB_CX * logoScale;
      const centerY = logoRect.top + VB_CY * logoScale;
      const diag = Math.hypot(width, height);
      m.setTransform(dpr, 0, 0, dpr, 0, 0);
      m.clearRect(0, 0, width, height);
      const shapeEased = easeOutExpo(condenseP);
      const startScaleFactor = Math.max(7.2, diag / 135 / Math.max(0.1, logoScale));
      const currentScale = logoScale * lerp(startScaleFactor, 1, shapeEased);
      const rotationRad = lerp(-0.22, 0, shapeEased);
      const seamPull = lerp(42, 0, easeInOutQuart(clamp01(condenseP * 1.08)));
      m.save();
      m.translate(centerX, centerY);
      m.rotate(rotationRad);
      m.scale(currentScale, currentScale);
      m.fillStyle = "#ffffff";
      m.save();
      m.translate(-VB_CX + seamPull * 0.6, -VB_CY + seamPull * 0.95);
      m.fill(upperPath);
      m.restore();
      m.save();
      m.translate(-VB_CX - seamPull * 0.6, -VB_CY - seamPull * 0.95);
      m.fill(lowerPath);
      m.restore();
      m.restore();
    }

    function renderFrame(now: number) {
      const elapsed = now - startTime;
      const tSec = elapsed / 1000;
      const logoRect = svgEl!.getBoundingClientRect();
      const logoScale = logoRect.width / VB_W;
      const rawCondense = clamp01((elapsed - FLOW_HOLD_MS) / CONDENSE_DURATION_MS);
      const convergeP = easeInOutQuart(rawCondense);

      drawFluidField(tSec, convergeP, logoRect, logoScale);
      drawContractingMask(rawCondense, logoRect, logoScale);

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      fluidCtx!.setTransform(1, 0, 0, 1, 0, 0);
      fluidCtx!.globalCompositeOperation = "destination-in";
      fluidCtx!.drawImage(maskCanvas, 0, 0);
      fluidCtx!.globalCompositeOperation = "source-over";
      ctx!.drawImage(fluidCanvas, 0, 0);

      if (elapsed >= HANDOFF_START_MS) {
        if (!handoffTriggered) {
          handoffTriggered = true;
          svgEl!.classList.add("is-settled");
          const remainingToExit = Math.max(0, EXIT_START_MS - elapsed);
          timers.push(window.setTimeout(() => svgEl!.classList.add("is-exiting"), remainingToExit));
          finish(remainingToExit + EXIT_DURATION_MS - 200);
        }
        const fadeP = clamp01((elapsed - HANDOFF_START_MS) / (HANDOFF_END_MS - HANDOFF_START_MS));
        canvas!.style.opacity = String(1 - easeInOutQuart(fadeP));
      }

      if (elapsed < HANDOFF_END_MS + 40) rafId = requestAnimationFrame(renderFrame);
      else { canvas!.style.opacity = "0"; rafId = null; }
    }

    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    try {
      resize();
      canvas.style.opacity = "1";
      startTime = performance.now();
      renderFrame(startTime);
    } catch {
      svgEl.classList.add("is-settled");
      finish(1200);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div id="awanc-splash" aria-hidden className={`awanc-splash fixed inset-0 z-[200] flex items-center justify-center overflow-hidden p-8 select-none ${phase === "revealing" ? "is-revealing" : ""}`}>
      <canvas ref={canvasRef} className="splash-canvas" />
      <svg ref={svgRef} className="splash-logo relative z-10 block h-auto w-52 max-w-[72vw] overflow-visible sm:w-64 md:w-72" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 440" role="img" aria-label="Awanc">
        <defs>
          <clipPath id="spl-clip-upper"><path d={UPPER_PATH_D} /></clipPath>
          <clipPath id="spl-clip-lower"><path d={LOWER_PATH_D} /></clipPath>
          <linearGradient id="spl-upper-base" x1="15%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#09070e" /><stop offset="52%" stopColor="#11091d" /><stop offset="100%" stopColor="#3b0952" />
          </linearGradient>
          <radialGradient id="spl-upper-magenta" cx="262" cy="226" r="158" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f229f5" stopOpacity="1" /><stop offset="28%" stopColor="#c314e8" stopOpacity="0.95" /><stop offset="58%" stopColor="#530a7d" stopOpacity="0.6" /><stop offset="100%" stopColor="#09070e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="spl-upper-blue" cx="118" cy="284" r="142" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1818ff" stopOpacity="1" /><stop offset="38%" stopColor="#4e10f0" stopOpacity="0.88" /><stop offset="72%" stopColor="#220863" stopOpacity="0.35" /><stop offset="100%" stopColor="#09070e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="spl-upper-vignette" cx="165" cy="95" r="155" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#08060c" stopOpacity="0.95" /><stop offset="65%" stopColor="#08060c" stopOpacity="0.45" /><stop offset="100%" stopColor="#08060c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="spl-lower-base" x1="20%" y1="15%" x2="78%" y2="90%">
            <stop offset="0%" stopColor="#2a0a36" /><stop offset="55%" stopColor="#0f0a16" /><stop offset="100%" stopColor="#09070d" />
          </linearGradient>
          <radialGradient id="spl-lower-gold" cx="484" cy="164" r="205" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffd200" stopOpacity="1" /><stop offset="24%" stopColor="#ff780a" stopOpacity="0.98" /><stop offset="52%" stopColor="#de2148" stopOpacity="0.85" /><stop offset="78%" stopColor="#4e0c4a" stopOpacity="0.4" /><stop offset="100%" stopColor="#09070d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="spl-lower-crimson" cx="352" cy="186" r="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#eb2d5c" stopOpacity="0.92" /><stop offset="45%" stopColor="#871464" stopOpacity="0.62" /><stop offset="100%" stopColor="#09070d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="spl-lower-shadow" cx="305" cy="365" r="175" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#09070c" stopOpacity="0.96" /><stop offset="65%" stopColor="#09070c" stopOpacity="0.55" /><stop offset="100%" stopColor="#09070c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="ribbon-upper" clipPath="url(#spl-clip-upper)">
          <rect x="60" y="50" width="330" height="240" fill="url(#spl-upper-base)" />
          <g className="glow-drift-cool">
            <rect x="60" y="50" width="330" height="240" fill="url(#spl-upper-blue)" />
            <rect x="60" y="50" width="330" height="240" fill="url(#spl-upper-magenta)" />
          </g>
          <rect x="60" y="50" width="330" height="240" fill="url(#spl-upper-vignette)" />
        </g>
        <g className="ribbon-lower" clipPath="url(#spl-clip-lower)">
          <rect x="175" y="155" width="330" height="240" fill="url(#spl-lower-base)" />
          <g className="glow-drift-warm">
            <rect x="175" y="155" width="330" height="240" fill="url(#spl-lower-crimson)" />
            <rect x="175" y="155" width="330" height="240" fill="url(#spl-lower-gold)" />
          </g>
          <rect x="175" y="155" width="330" height="240" fill="url(#spl-lower-shadow)" />
        </g>
      </svg>
    </div>
  );
}
