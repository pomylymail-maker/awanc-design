import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildPreviewHtml } from "@/lib/preview-html";

/** Renders generated code in an isolated sandbox (no same-origin access), scaled to fit its container. */
export function PreviewFrame({ code, width, height, interactive = false, fit = "width", placeholder }: {
  code: string; width: number; height: number; interactive?: boolean; fit?: "width" | "contain"; placeholder?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const html = useMemo(() => buildPreviewHtml(code), [code]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const sw = el.clientWidth / width;
      const sh = el.clientHeight / height;
      setScale(Math.min(1, fit === "contain" ? Math.min(sw, sh) : sw));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height, fit]);

  useEffect(() => setLoaded(false), [html]);

  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      <div className={`absolute inset-0 transition-opacity duration-700 ease-fluid ${loaded ? "pointer-events-none opacity-0" : "opacity-100"}`}>{placeholder ?? <div className="absolute inset-0 skeleton" />}</div>
      {scale > 0 && (
        <iframe
          title="Design preview"
          sandbox="allow-scripts"
          srcDoc={html}
          onLoad={() => setTimeout(() => setLoaded(true), 250)}
          className={`absolute left-1/2 top-0 border-0 bg-card transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${interactive ? "" : "pointer-events-none"}`}
          style={{ width, height: fit === "contain" ? height : (box.current?.clientHeight ?? height) / scale, transform: `translateX(-50%) scale(${scale})`, transformOrigin: "top center" }}
        />
      )}
    </div>
  );
}
