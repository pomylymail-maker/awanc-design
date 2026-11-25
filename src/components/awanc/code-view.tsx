import { Highlight, themes } from "prism-react-renderer";
import { useState } from "react";
import { Copy, Download, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type CodeFile = { name: string; language: string; content: string };

export function CodeView({ files, onDownload }: { files: CodeFile[]; onDownload: () => void }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const file = files[active] ?? files[0];
  if (!file) return null;
  async function copy() {
    if (!file) return;
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy the code. Try downloading it instead.", { position: "top-center" });
    }
  }
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-card animate-rise">
      <div className="flex items-center gap-1 border-b px-2 py-1.5">
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto scrollbar-none">
          {files.map((f, i) => (
            <button key={f.name} onClick={() => setActive(i)} className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${i === active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{f.name}</button>
          ))}
        </div>
        <span className="hidden px-2 text-xs text-muted-foreground sm:inline">React 18 · Tailwind v4 · Vite</span>
        <Button size="sm" variant="ghost" onClick={() => void copy()}>
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{copied ? "Copied" : "Copy"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDownload}><Download className="size-3.5" />Download</Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <Highlight code={file.content} language={file.language} theme={themes.github}>
          {({ tokens, getLineProps, getTokenProps }) => (
            <pre className="min-w-fit py-4 font-mono text-[12.5px] leading-6">
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })} className="flex px-4">
                  <span className="mr-5 w-8 shrink-0 select-none text-right text-muted-foreground/60">{i + 1}</span>
                  <span>{line.map((t, k) => <span key={k} {...getTokenProps({ token: t })} />)}</span>
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}
