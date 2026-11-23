import { describe, expect, it } from "vitest";
import { prepareModule, packagesOf } from "@/lib/preview-runtime";
import { closestIcon, fixIcons, parseDesign, validateCode } from "@/lib/ai/generate.server";

const ok = `import { useState } from "react";\nimport { motion } from "framer-motion";\nexport default function App() { const [n] = useState(0); return <motion.div>{n}</motion.div>; }`;

describe("design validation", () => {
  it("accepts react, lucide-react, framer-motion and recharts", () => {
    expect(validateCode(ok)).toBeNull();
    expect(validateCode(`import { LineChart } from "recharts";\nimport { Search } from "lucide-react";\nexport default function App(){return <LineChart/>}`)).toBeNull();
  });
  it("rejects any other package", () => {
    expect(validateCode(`import x from "lodash";\nexport default function App(){return null}`)).toMatch(/lodash/);
  });
  it("rejects JSX that does not compile", () => {
    expect(validateCode(`export default function App(){ return <div>{</div> }`)).toMatch(/does not compile/);
  });
  it("reports a cut-off file", () => {
    expect(parseDesign("TITLE: X\n```jsx\nexport default function App(){").problem).toMatch(/cut off/);
  });
  it("swaps invented icon names for real ones without touching the JSX", () => {
    expect(closestIcon("BarChart3")).not.toBe("Circle");
    const fixed = fixIcons(`import { Search, TotallyFakeThing } from "lucide-react";`);
    expect(fixed).toContain("Search");
    expect(fixed).toMatch(/\w+ as TotallyFakeThing/);
  });
});

describe("preview module", () => {
  it("renders the default export and adds missing React names", () => {
    const out = prepareModule(`export default function App(){ const [a] = useState(1); return <div>{a}</div> }`);
    expect(out).toContain(`import { useState } from "react";`);
    expect(out).toContain("__awancH(App)");
  });
  it("tolerates unknown lucide icons in the preview", () => {
    const out = prepareModule(`import { Nope as X } from "lucide-react";\nexport default function App(){return <X/>}`);
    expect(out).toContain(`const X = __lucide0["Nope"] || __lucide0.Circle;`);
  });
  it("lists only packages the design imports", () => {
    expect(packagesOf(ok).sort()).toEqual(["framer-motion", "react", "react-dom"]);
  });
});
