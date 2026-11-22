/**
 * Liquid press feedback for every button in the app: a soft ink drop that spreads from the
 * exact point of contact plus a springy squeeze-and-settle. Installed once from the root.
 */
const SELECTOR = 'button, [role="button"], [role="tab"], [role="menuitem"], a[data-press]';
const EASE = "cubic-bezier(.16,1,.3,1)";

export function installPress() {
  if (typeof window === "undefined") return () => {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || reduce.matches) return;
    const el = (e.target as Element | null)?.closest?.(SELECTOR) as HTMLElement | null;
    if (!el || el.matches(':disabled, [aria-disabled="true"], [data-disabled], [data-no-press]')) return;
    const r = el.getBoundingClientRect();
    if (r.width > 560 || r.height > 320) return; // large surfaces (design previews) stay still

    // Ink drop
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    const host = document.createElement("span");
    host.className = "press-host";
    const drop = document.createElement("span");
    drop.className = "press-ripple";
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    Object.assign(drop.style, { width: `${d}px`, height: `${d}px`, left: `${x - d / 2}px`, top: `${y - d / 2}px` });
    host.appendChild(drop);
    el.appendChild(host);
    drop.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 700, easing: EASE, fill: "forwards" });

    // Squeeze
    const s = Math.min(0.985, Math.max(0.94, 1 - 6 / r.width));
    const squeeze = el.animate([{ transform: "scale(1)" }, { transform: `scale(${s})` }], { duration: 160, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });

    let done = false;
    const release = () => {
      if (done) return;
      done = true;
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      squeeze.cancel();
      el.animate(
        [{ transform: `scale(${s})` }, { transform: `scale(${1 + (1 - s) * 0.3})`, offset: 0.45 }, { transform: "scale(1)" }],
        { duration: 560, easing: EASE },
      );
      const fade = drop.animate([{ opacity: 0.14 }, { opacity: 0 }], { duration: 650, delay: 120, easing: "ease-out", fill: "forwards" });
      fade.onfinish = () => host.remove();
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
  };

  document.addEventListener("pointerdown", onDown, { passive: true });
  return () => document.removeEventListener("pointerdown", onDown);
}
