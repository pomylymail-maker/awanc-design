import JSZip from "jszip";
import { buildPreviewHtml } from "./preview-html";
import { BASE_CSS, PACKAGE_VERSIONS, packagesOf } from "./preview-runtime";
import type { CodeFile } from "@/components/awanc/code-view";

const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design";

/** A ready-to-run Vite + React + Tailwind v4 project; App.jsx is exactly the previewed code. */
export function filesFor(code: string, title: string): CodeFile[] {
  const deps = Object.fromEntries(packagesOf(code).map((p) => [p, PACKAGE_VERSIONS[p] ?? "latest"]));
  const pkg = {
    name: slug(title),
    private: true,
    version: "0.1.0",
    type: "module",
    scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
    dependencies: deps,
    devDependencies: { "@tailwindcss/vite": "^4.1.0", "@vitejs/plugin-react": "^4.3.4", tailwindcss: "^4.1.0", vite: "^6.0.0" },
  };
  return [
    { name: "src/App.jsx", language: "jsx", content: code },
    { name: "src/main.jsx", language: "jsx", content: `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport App from "./App.jsx";\nimport "./index.css";\n\ncreateRoot(document.getElementById("root")).render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n);\n` },
    { name: "src/index.css", language: "css", content: `@import "tailwindcss";\n\n${BASE_CSS}\n` },
    { name: "index.html", language: "markup", content: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${title.replace(/</g, "&lt;")}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.jsx"></script>\n  </body>\n</html>\n` },
    { name: "package.json", language: "json", content: JSON.stringify(pkg, null, 2) + "\n" },
    { name: "vite.config.js", language: "javascript", content: `import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nimport tailwindcss from "@tailwindcss/vite";\n\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n});\n` },
    { name: "preview.html", language: "markup", content: buildPreviewHtml(code) },
    { name: "README.md", language: "markdown", content: `# ${title}\n\nDesigned with Awanc Design.\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\n- \`src/App.jsx\` — the whole interface as one React component.\n- Stack: React 18, Tailwind CSS v4, Vite${packagesOf(code).filter((p) => !p.startsWith("react")).map((p) => `, ${p}`).join("")}.\n- \`preview.html\` — open directly in a browser to run it without installing anything.\n` },
  ];
}

export async function downloadZip(code: string, title: string) {
  const zip = new JSZip();
  const root = zip.folder(slug(title))!;
  for (const f of filesFor(code, title)) root.file(f.name, f.content);
  const blob = await zip.generateAsync({ type: "blob" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${slug(title)}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
