import { useQueryClient } from "@tanstack/react-query";
import { Maximize2, MoreHorizontal, RotateCw, Star, Bookmark, Copy, Shuffle, Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { PreviewFrame } from "./preview-frame";
import { InterfaceSkeleton, skeletonKind } from "./skeletons";
import { DEVICE_SIZES, STAGES, outputType } from "@/lib/output-types";
import type { Design, Version } from "@/lib/project-data";
import { createVariation, deleteDesign, patchDesign, regenerateDesign, retryDesign } from "@/lib/actions";

export function DesignCard({ design, version, stage, onOpen, large }: {
  design: Design; version: Version | null; stage: number | undefined; onOpen: () => void; large?: boolean;
}) {
  const qc = useQueryClient();
  const ot = outputType(design.output_type);
  const size = DEVICE_SIZES[ot.device];
  const busy = stage !== undefined;
  const interrupted = !busy && (design.status === "generating" || design.status === "queued");
  const failed = !busy && (design.status === "failed" || interrupted);
  const ready = !!version;
  const kind = skeletonKind(design.output_type, ot.device);
  const steps = STAGES;
  const run = (fn: () => Promise<unknown>, ok?: string) => fn().then(() => ok && toast.success(ok)).catch((e) => toast.error(e?.message ?? "Something went wrong"));

  return (
    <article className="group relative animate-rise overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow hover:shadow-lift">
      {busy && <div aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-brand skeleton-sheen-brand" />}
      <header className="flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium">{ready || !busy ? design.title : "Untitled"}</h3>
          <p className="text-xs text-muted-foreground">{ot.label}{version ? ` · v${version.version}` : ""}</p>
        </div>
        {design.favorite && <Star className="size-3.5 fill-magenta text-magenta" />}
        <Button size="icon" variant="ghost" className="size-8" disabled={!ready} onClick={onOpen} aria-label="Expand"><Maximize2 className="size-4" /></Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button size="icon" variant="ghost" className="size-8" aria-label="More actions"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem disabled={busy} onClick={() => run(() => regenerateDesign(design, qc), "Making a fresh direction — open it to compare with the previous one")}><RotateCw />Regenerate</DropdownMenuItem>
            <DropdownMenuItem disabled={!ready || busy} onClick={() => run(() => createVariation(design, qc), "Variation started — open this design to compare")}><Shuffle />Create variation</DropdownMenuItem>
            <DropdownMenuItem onClick={() => run(() => patchDesign(design, { favorite: !design.favorite }, qc), design.favorite ? "Removed from favorites" : "Added to favorites")}><Star />{design.favorite ? "Unfavorite" : "Favorite"}</DropdownMenuItem>
            <DropdownMenuItem disabled={!ready} onClick={() => run(() => patchDesign(design, { saved: !design.saved }, qc), design.saved ? "Removed from saved" : "Saved to your library")}><Bookmark />{design.saved ? "Unsave" : "Save"}</DropdownMenuItem>
            <DropdownMenuItem disabled={!ready} onClick={() => { if (version) run(() => navigator.clipboard.writeText(version.code), "Code copied"); }}><Copy />Copy code</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onClick={() => run(() => deleteDesign(design, qc), "Design deleted")}><Trash2 />Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div
        role="button"
        tabIndex={ready ? 0 : -1}
        onClick={() => ready && onOpen()}
        onKeyDown={(e) => e.key === "Enter" && ready && onOpen()}
        className={`relative block w-full cursor-pointer overflow-hidden border-t bg-canvas text-left ${large ? "aspect-[16/10]" : "aspect-[4/3]"}`}
      >
        {ready && (
          <div className={`absolute inset-0 ${ot.device === "mobile" ? "flex justify-center p-5" : ""}`}>
            {ot.device === "mobile" ? (
              <div className="h-full overflow-hidden rounded-[22px] border-[5px] border-primary bg-card shadow-soft" style={{ aspectRatio: `${size.w}/${size.h}` }}>
                <PreviewFrame code={version.code} width={size.w} height={size.h} placeholder={<InterfaceSkeleton kind={kind} />} />
              </div>
            ) : (
              <PreviewFrame code={version.code} width={size.w} height={size.h} placeholder={<InterfaceSkeleton kind={kind} />} />
            )}
          </div>
        )}
        {busy && (
          <div className={`absolute inset-0 ${ready ? "bg-background/85 backdrop-blur-[3px]" : ""} animate-rise`}>
            <div className={`absolute inset-0 ${ot.device === "mobile" ? "flex justify-center p-5" : ""}`}>
              {ot.device === "mobile" ? (
                <div className="h-full overflow-hidden rounded-[22px] border-[5px] border-border bg-card" style={{ aspectRatio: `${size.w}/${size.h}` }}>
                  <InterfaceSkeleton kind={kind} stage={stage} />
                </div>
              ) : (
                <InterfaceSkeleton kind={kind} stage={stage} />
              )}
            </div>
            <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full border bg-card/95 py-1.5 pl-3 pr-3.5 text-xs shadow-soft backdrop-blur-sm">
              <span className="flex gap-1" aria-hidden>
                {steps.map((_, i) => (
                  <span key={i} className={`h-1 rounded-full transition-[width,background-color] duration-700 ease-fluid ${(stage ?? -1) > i ? "w-3 bg-foreground/70" : (stage ?? -1) === i ? "w-5 skeleton" : "w-1.5 bg-border"}`} />
                ))}
              </span>
              <span key={stage} className="animate-word">{stage === -1 ? "Queued" : STAGES[stage ?? 0]}</span>
            </div>
          </div>
        )}
        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/90 p-6 text-center">
            <AlertCircle className="size-5 text-destructive" />
            <p className="max-w-xs text-xs text-muted-foreground">{interrupted ? "Generation was interrupted." : design.error || "This design couldn't be generated."}</p>
            <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); run(() => retryDesign(design, qc), "Trying again"); }}><RotateCw className="size-3.5" />Retry</Button>
          </div>
        )}
      </div>
      {ready && design.error && !busy && (
        <p className="border-t px-4 py-2 text-xs text-destructive">Last update failed: {design.error}</p>
      )}
    </article>
  );
}
