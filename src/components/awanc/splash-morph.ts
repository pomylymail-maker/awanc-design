type Pixel = { x: number; y: number; r: number; g: number; b: number };

/** Raster correspondence keeps the actual ribbon colours moving into the letter strokes. */
export function morphLogoToWord(canvas: HTMLCanvasElement, logo: SVGSVGElement, word: HTMLElement, complete: () => void) {
  let cancelled = false;
  let frame = 0;
  let url = "";
  const run = async () => {
    await document.fonts.load('italic 112px "Instrument Serif"');
    if (cancelled) return;
    const clone = logo.cloneNode(true) as SVGSVGElement;
    clone.removeAttribute("class");
    clone.removeAttribute("style");
    clone.setAttribute("width", "560");
    clone.setAttribute("height", "440");
    url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const image = new Image();
    image.src = url;
    await image.decode();
    if (cancelled) return;
    const ctx = canvas.getContext("2d");
    const buffer = document.createElement("canvas");
    buffer.width = 480;
    buffer.height = 300;
    const b = buffer.getContext("2d", { willReadFrequently: true });
    if (!ctx || !b) throw new Error("Canvas unavailable");
    const logoRect = logo.getBoundingClientRect();
    b.drawImage(image, 240 - logoRect.width / 2, 150 - logoRect.height / 2, logoRect.width, logoRect.height);
    const sample = (): Pixel[] => {
      const { data } = b.getImageData(0, 0, 480, 300);
      const pixels: Pixel[] = [];
      for (let x = 0; x < 480; x += 2) {
        for (let y = 0; y < 300; y += 2) {
          const i = (y * 480 + x) * 4;
          if ((data[i + 3] ?? 0) > 100) pixels.push({ x: x - 240, y: y - 150, r: data[i] ?? 0, g: data[i + 1] ?? 0, b: data[i + 2] ?? 0 });
        }
      }
      return pixels;
    };
    const source = sample();
    b.clearRect(0, 0, 480, 300);
    b.font = getComputedStyle(word).font;
    b.textAlign = "center";
    b.textBaseline = "alphabetic";
    b.fillStyle = getComputedStyle(word).color;
    const metrics = b.measureText("designs");
    b.fillText("designs", 240, 150 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
    const target = sample();
    if (!source.length || !target.length) throw new Error("Empty morph mask");
    const count = Math.max(source.length, target.length);
    const pairs = Array.from({ length: count }, (_, i) => ({
      from: source[Math.floor(i * source.length / count)],
      to: target[Math.floor(i * target.length / count)],
    }));
    const started = performance.now();
    logo.classList.add("is-morphing");
    canvas.style.opacity = "1";
    const draw = (now: number) => {
      if (cancelled) return;
      const p = Math.min(1, (now - started) / 1350);
      const ease = p * p * p * (p * (p * 6 - 15) + 10);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const { from, to } of pairs) {
        if (!from || !to) continue;
        const mix = (a: number, z: number) => a + (z - a) * ease;
        const arc = Math.sin(p * Math.PI) * Math.sin(from.x * 0.018) * 14;
        ctx.fillStyle = `rgb(${Math.round(mix(from.r, to.r))} ${Math.round(mix(from.g, to.g))} ${Math.round(mix(from.b, to.b))})`;
        ctx.beginPath();
        ctx.arc(w / 2 + mix(from.x, to.x), h / 2 + mix(from.y, to.y) + arc, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      if (p < 1) frame = requestAnimationFrame(draw);
      else {
        word.classList.add("is-ready");
        canvas.style.opacity = "0";
        complete();
      }
    };
    frame = requestAnimationFrame(draw);
  };
  void run().catch(() => {
    if (cancelled) return;
    logo.classList.add("is-morphing");
    canvas.style.opacity = "0";
    word.classList.add("is-ready");
    complete();
  });
  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
    if (url) URL.revokeObjectURL(url);
  };
}