import JSZip from "jszip";
import { buildPreviewHtml } from "./preview-html";
import type { CodeFile } from "@/components/awanc/code-view";

export function filesFor(code: string, title: string): CodeFile[] {
  return [
    { name: "App.jsx", language: "jsx", content: code },
    { name: "index.html", language: "markup", content: buildPreviewHtml(code) },
    { name: "README.md", language: "markdown", content: `# ${title}\n\nGenerated with Awanc Design.\n\n- \`App.jsx\` — the React 18 component (Tailwind CSS classes).\n- \`index.html\` — open in a browser to run it standalone.\n\nTo use in a Vite + React + Tailwind project, drop \`App.jsx\` into \`src/\`.\n` },
  ];
}

export async function downloadZip(code: string, title: string) {
  const zip = new JSZip();
  for (const f of filesFor(code, title)) zip.file(f.name, f.content);
  const blob = await zip.generateAsync({ type: "blob" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "design"}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
