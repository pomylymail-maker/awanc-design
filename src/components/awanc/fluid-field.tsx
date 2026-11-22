import { useEffect, useRef } from "react";

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
// Domain-warped noise "liquid silk" in soft, matte pastel tints of the logo palette.
const FRAG = `precision highp float;
uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
  float T=t*.045;
  vec2 mm=(m-uv)*vec2(r.x/r.y,1.);float md=exp(-dot(mm,mm)*6.);
  vec2 q=vec2(fbm(p+T),fbm(p+vec2(5.2,1.3)-T));
  vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+T*1.3+mm*md*.9),fbm(p+3.*q+vec2(8.3,2.8)-T));
  float f=fbm(p+3.5*w);
  vec3 bg=vec3(.988,.984,.992);
  vec3 c1=vec3(.80,.82,.97);vec3 c2=vec3(.94,.80,.93);vec3 c3=vec3(.99,.86,.80);vec3 c4=vec3(.99,.94,.80);
  vec3 col=mix(c1,c2,smoothstep(.2,.8,q.x));
  col=mix(col,c3,smoothstep(.35,.95,w.y));
  col=mix(col,c4,smoothstep(.6,1.,f)*.6);
  float silk=smoothstep(.25,.95,f);
  col=mix(bg,col,silk*.9);
  float lines=smoothstep(.0,.02,abs(fract(f*7.)-.5)-.47);
  col=mix(col,col*.965,(1.-lines)*silk*.6);
  gl_FragColor=vec4(col,1.);
}`;

export function FluidField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const gl = c?.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!c || !gl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m");
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    // Rendered at reduced resolution and ~30fps: it is a soft background, so this is invisible but far lighter on phones.
    const scale = window.innerWidth < 768 ? 0.33 : 0.5;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
    io.observe(c);
    let last = 0;
    const resize = () => {
      c.width = Math.max(1, c.clientWidth * scale);
      c.height = Math.max(1, c.clientHeight * scale);
      gl.viewport(0, 0, c.width, c.height);
    };
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      mouse.tx = (e.clientX - b.left) / b.width;
      mouse.ty = 1 - (e.clientY - b.top) / b.height;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    window.addEventListener("pointermove", move);
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      if (!reduce && (now - last < 33 || !visible)) { if (!document.hidden) raf = requestAnimationFrame(frame); return; }
      last = now;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      gl.uniform2f(uR, c.width, c.height);
      gl.uniform1f(uT, reduce ? 20 : (now - start) / 1000 + 20);
      gl.uniform2f(uM, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const vis = () => { if (!document.hidden && !reduce) raf = requestAnimationFrame(frame); };
    document.addEventListener("visibilitychange", vis);
    requestAnimationFrame(() => c.classList.add("opacity-100"));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full opacity-0 transition-opacity duration-[1500ms] ${className}`} />;
}

export function FluidWords({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className={`animate-word ${className}`} style={{ animationDelay: `${delay + i * 70}ms` }}>
          {w}{"\u00a0"}
        </span>
      ))}
    </>
  );
}

export function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const b = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - b.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - b.top}px`);
}
