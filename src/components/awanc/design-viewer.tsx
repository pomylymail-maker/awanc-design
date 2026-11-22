import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { X, Monitor, Tablet, Smartphone, RotateCw, Download, Bookmark, Shuffle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PreviewFrame } from "./preview-frame";
import { CodeView } from "./code-view";
import { DEVICE_SIZES, outputType, type Device } from "@/lib/output-types";
import type { Design, Version } from "@/lib/project-data";
import { createVariation, patchDesign, regenerateDesign } from "@/lib/actions";
import { downloadZip, filesFor } from "@/lib/export";

export function DesignViewer({ design, versions, onClose }: { design: Design; versions: Version[]; onClose: () => void }) {
  const qc = useQueryClient();
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<Device>(outputType(design.output_type).device);
  const sorted = [...versions].sort((a, b) => b.version - a.version);
  const version = versions.find((v) => v.version === design.current_version) ?? sorted[0];
  const size = DEVICE_SIZES[device];

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  if (!version) return null;
  const run = (fn: () => Promise<unknown>, ok?: string) => fn().then(() => ok && toast.success(ok)).catch((e) => toast.error(e?.message ?? "Failed"));
  const devices: { id: Device; icon: typeof Monitor }[] = [{ id: "desktop", icon: Monitor }, { id: "tablet", icon: Tablet }, { id: "mobile", icon: Smartphone }];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background animate-rise" role="dialog" aria-label={design.title}>
      <header className="flex flex-wrap items-center gap-2 border-b px-3 py-2 sm:px-4">
        <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close"><X className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium">{design.title}</h2>
          <p className="text-xs text-muted-foreground">{outputType(design.output_type).label}</p>
        </div>
        <div className="flex rounded-lg border bg-card p-0.5">
          {devices.map(({ id, icon: I }) => (
            <button key={id} onClick={() => setDevice(id)} aria-label={DEVICE_SIZES[id].label} className={`rounded-md p-1.5 transition-colors ${device === id ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}><I className="size-4" /></button>
          ))}
        </div>
        <Select value={String(version.version)} onValueChange={(v) => run(() => patchDesign(design, { current_version: Number(v) }, qc))}>
          <SelectTrigger className="h-9 w-[92px]"><SelectValue /></SelectTrigger>
          <SelectContent>{sorted.map((v) => <SelectItem key={v.id} value={String(v.version)}>v{v.version}</SelectItem>)}</SelectContent>
        </Select>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => run(() => regenerateDesign(design, qc), "Regenerating a new direction")}><RotateCw className="size-3.5" /><span className="hidden md:inline">Regenerate</span></Button>
          <Button size="sm" variant="ghost" onClick={() => run(() => createVariation(design, qc), "Variation queued")}><Shuffle className="size-3.5" /><span className="hidden md:inline">Variation</span></Button>
          <Button size="sm" variant="ghost" onClick={() => run(() => downloadZip(version.code, design.title))}><Download className="size-3.5" /><span className="hidden md:inline">Export</span></Button>
          <Button size="sm" variant={design.saved ? "secondary" : "brand"} onClick={() => run(() => patchDesign(design, { saved: !design.saved }, qc), design.saved ? "Removed from saved" : "Saved")}>
            <Bookmark className={`size-3.5 ${design.saved ? "fill-current" : ""}`} />{design.saved ? "Saved" : "Save"}
          </Button>
        </div>
      </header>

      <main className="min-h-0 flex-1 bg-canvas p-3 sm:p-6">
        {mode === "preview" ? (
          <div key="preview" className="mx-auto h-full animate-rise overflow-hidden rounded-xl border bg-card shadow-soft transition-[max-width] duration-700 ease-fluid" style={{ maxWidth: size.w }}>
            <PreviewFrame key={version.id} code={version.code} width={size.w} height={size.h} interactive fit="width" />
          </div>
        ) : (
          <div className="mx-auto h-full max-w-5xl">
            <CodeView files={filesFor(version.code, design.title)} onDownload={() => run(() => downloadZip(version.code, design.title))} />
          </div>
        )}
      </main>

      <footer className="flex justify-center border-t bg-background py-3">
        <div className="relative grid grid-cols-2 rounded-full border bg-card p-1 shadow-soft">
          <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-primary transition-transform duration-500 ease-fluid" style={{ transform: mode === "code" ? "translateX(100%)" : "none" }} />
          {(["preview", "code"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`relative z-10 rounded-full px-7 py-2 text-sm font-medium capitalize transition-colors duration-500 ${mode === m ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{m}</button>
          ))}
        </div>
      </footer>
    </div>
  );
}
