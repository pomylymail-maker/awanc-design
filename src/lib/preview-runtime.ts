/**
 * The runtime every generated design runs on — shared by the sandboxed preview,
 * server-side validation and the exported Vite project, so all three agree.
 */
export const LIBS: Record<string, string> = {
  react: "https://esm.sh/react@18.3.1",
  "react/jsx-runtime": "https://esm.sh/react@18.3.1/jsx-runtime",
  "react-dom": "https://esm.sh/react-dom@18.3.1?external=react",
  "react-dom/client": "https://esm.sh/react-dom@18.3.1/client?external=react",
  "lucide-react": "https://esm.sh/lucide-react@0.575.0?external=react",
  "framer-motion": "https://esm.sh/framer-motion@11.15.0?external=react,react-dom",
  recharts: "https://esm.sh/recharts@2.15.0?external=react,react-dom",
};

/** Package versions for the exported project, keyed by package name. */
export const PACKAGE_VERSIONS: Record<string, string> = {
  react: "^18.3.1",
  "react-dom": "^18.3.1",
  "lucide-react": "^0.575.0",
  "framer-motion": "^11.15.0",
  recharts: "^2.15.0",
};

/** Module specifiers a design may import. `motion/react` is served by framer-motion. */
export const ALLOWED_IMPORTS = ["react", "react-dom", "react-dom/client", "lucide-react", "framer-motion", "motion/react", "recharts"];

export const TAILWIND_BROWSER = "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4";

/** Tailwind v4 base tweaks so designs read the same in preview and export. */
export const BASE_CSS = `@layer base {
  *, ::after, ::before, ::backdrop, ::file-selector-button { border-color: var(--color-gray-200, currentColor); }
  button:not(:disabled), [role="button"]:not(:disabled) { cursor: pointer; }
  input::placeholder, textarea::placeholder { color: var(--color-gray-400); }
  html { -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
}`;

export function importsOf(code: string): string[] {
  return Array.from(code.matchAll(/^\s*import\s+(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/gm), (m) => m[1]!);
}

/** Packages the design actually uses (for package.json). */
export function packagesOf(code: string): string[] {
  const pkgs = new Set(["react", "react-dom"]);
  for (const spec of importsOf(code)) {
    if (spec === "motion/react") pkgs.add("framer-motion");
    else if (spec.startsWith("react-dom")) pkgs.add("react-dom");
    else if (PACKAGE_VERSIONS[spec]) pkgs.add(spec);
  }
  return [...pkgs];
}

const REACT_NAMES = [
  "useState", "useEffect", "useRef", "useMemo", "useCallback", "useReducer", "useContext", "createContext",
  "useLayoutEffect", "useId", "useTransition", "useDeferredValue", "useSyncExternalStore", "Fragment", "forwardRef", "memo",
];

/**
 * Turns a design file into a browser module: maps `motion/react`, makes lucide
 * imports tolerant of unknown icon names, adds React names older designs used
 * without importing, and appends the render call.
 */
export function prepareModule(code: string): string {
  let src = code.replace(/from\s+(["'])motion\/react\1/g, 'from "framer-motion"');

  let n = 0;
  src = src.replace(/import\s*\{([^}]*)\}\s*from\s*["']lucide-react["'];?/g, (_m, names: string) => {
    const ns = `__lucide${n++}`;
    const decls = names
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((spec) => {
        const [orig, alias] = spec.split(/\s+as\s+/).map((s) => s.trim());
        return `const ${alias || orig} = ${ns}[${JSON.stringify(orig)}] || ${ns}.Circle;`;
      });
    return `import * as ${ns} from "lucide-react";\n${decls.join("\n")}`;
  });

  const body = src.replace(/^\s*import[\s\S]*?["'][^"']+["'];?\s*$/gm, "");
  const imported = new Set(
    Array.from(src.matchAll(/import\s+(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*["']react["']/g)).flatMap((m) =>
      m[1]!.split(",").map((s) => s.trim().split(/\s+as\s+/).pop()!.trim()),
    ),
  );
  const missing = REACT_NAMES.filter(
    (name) =>
      !imported.has(name) &&
      new RegExp(`(?<![\\w.$])${name}\\b`).test(body) &&
      !new RegExp(`(?:function|const|let|var|class)\\s+${name}\\b`).test(body),
  );
  const head: string[] = [];
  if (missing.length) head.push(`import { ${missing.join(", ")} } from "react";`);
  if (/(?<![\w.$])React\./.test(body) && !/import\s+(?:\*\s+as\s+)?React\b/.test(src)) head.push(`import * as React from "react";`);

  const name =
    src.match(/export\s+default\s+function\s+([A-Za-z_$][\w$]*)/)?.[1] ??
    src.match(/export\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/m)?.[1] ??
    "App";

  return [
    ...head,
    src,
    `import { createElement as __awancH } from "react";`,
    `import { createRoot as __awancRoot } from "react-dom/client";`,
    `__awancRoot(document.getElementById("root")).render(__awancH(${name}));`,
  ].join("\n");
}
