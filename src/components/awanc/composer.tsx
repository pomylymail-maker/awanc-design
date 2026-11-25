import { useEffect, useRef, useState } from "react";
import { ArrowUp, Paperclip, SlidersHorizontal, ChevronDown, Check, X, Smartphone, Monitor, MousePointerClick, Sparkles, LayoutGrid, type LucideIcon } from "lucide-react";

const ICONS: Partial<Record<string, LucideIcon>> = { app: Smartphone, website: Monitor, buttons: MousePointerClick, animations: Sparkles, components: LayoutGrid };
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { OUTPUT_TYPES, QUICK_OUTPUT_TYPES, outputType, type GenSettings, type OutputTypeId } from "@/lib/output-types";
import { toast } from "sonner";

const QUICK: readonly OutputTypeId[] = QUICK_OUTPUT_TYPES;

async function toDataUrl(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 1024 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * s);
  c.height = Math.round(img.height * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: T[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)} className={`rounded-full border px-2.5 py-1 text-xs capitalize transition-[background-color,color,border-color] duration-150 ease-fluid ${value === o ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>{o}</button>
      ))}
    </div>
  );
}

export function Composer({ onSubmit, busy, seed, hasDesigns, settings, setSettings }: {
  onSubmit: (p: { prompt: string; types: OutputTypeId[]; references: string[] }) => Promise<boolean>;
  busy: boolean; seed: string; hasDesigns: boolean; settings: GenSettings; setSettings: (s: GenSettings) => void;
}) {
  const [text, setText] = useState("");
  const [types, setTypes] = useState<OutputTypeId[]>(["website"]);
  const [refs, setRefs] = useState<string[]>([]);
  const ta = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => { if (seed) { setText(seed); ta.current?.focus(); } }, [seed]);
  useEffect(() => { const el = ta.current; if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 240) + "px"; } }, [text]);

  const toggle = (id: OutputTypeId) => setTypes((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
  const all = types.length === OUTPUT_TYPES.length;
  const extra = types.filter((t) => !QUICK.includes(t));

  async function send() {
    if (!text.trim() || busy) return;
    if (!types.length && !hasDesigns) { toast.error("Pick at least one output type"); return; }
    const sent = { text, refs };
    setText(""); setRefs([]);
    const ok = await onSubmit({ prompt: sent.text.trim(), types, references: sent.refs });
    if (!ok) { setText(sent.text); setRefs(sent.refs); }
    ta.current?.focus();
  }

  async function addFiles(list: FileList | null) {
    if (!list) return;
    const next = await Promise.all(Array.from(list).slice(0, 4 - refs.length).map(toDataUrl));
    setRefs((r) => [...r, ...next].slice(0, 4));
  }

  return (
    <div className="group/composer relative rounded-[24px] bg-gradient-to-br from-cobalt/25 via-border to-ember/25 p-px shadow-lift transition-[background,box-shadow] duration-300 ease-fluid focus-within:from-cobalt/50 focus-within:to-ember/50">
    <div className="rounded-[23px] bg-card">
      {refs.length > 0 && (
        <div className="flex gap-2 px-4 pt-3">
          {refs.map((r, i) => (
            <div key={i} className="relative">
              <img src={r} alt="Reference" className="size-14 rounded-lg border object-cover" />
              <button onClick={() => setRefs(refs.filter((_, j) => j !== i))} className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full border bg-card" aria-label="Remove reference"><X className="size-3" /></button>
            </div>
          ))}
        </div>
      )}
      <Textarea
        ref={ta}
        autoFocus
        value={text}
        rows={1}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
        placeholder={hasDesigns ? "Refine a design, or describe something new…" : "Describe the interface you imagine..."}
        className="min-h-[56px] resize-none border-0 bg-transparent px-5 pt-4 text-[15px] shadow-none focus-visible:ring-0"
      />
      <div className="flex items-center gap-1.5 px-3 pb-3 pt-1">
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { void addFiles(e.target.files); e.target.value = ""; }} />
        <Button size="icon" variant="ghost" className="size-9 shrink-0 rounded-full" onClick={() => file.current?.click()} aria-label="Attach reference images"><Paperclip className="size-4" /></Button>
        <Popover>
          <PopoverTrigger asChild><Button size="icon" variant="ghost" className="size-9 shrink-0 rounded-full" aria-label="Design preferences"><SlidersHorizontal className="size-4" /></Button></PopoverTrigger>
          <PopoverContent align="start" className="w-80 space-y-4">
            <div><p className="mb-2 text-xs font-medium">Theme</p><Seg value={settings.theme} options={["auto", "light", "dark"]} onChange={(theme) => setSettings({ ...settings, theme })} /></div>
            <div><p className="mb-2 text-xs font-medium">Personality</p><Seg value={settings.personality} options={["auto", "minimal", "editorial", "luxury", "playful", "corporate", "experimental"]} onChange={(personality) => setSettings({ ...settings, personality })} /></div>
            <div><p className="mb-2 text-xs font-medium">Density</p><Seg value={settings.density} options={["spacious", "balanced", "compact"]} onChange={(density) => setSettings({ ...settings, density })} /></div>
            <div><p className="mb-2 text-xs font-medium">Colors</p><Input value={settings.colors} onChange={(e) => setSettings({ ...settings, colors: e.target.value })} placeholder="e.g. warm sand, olive, ink" /></div>
            <div><p className="mb-2 text-xs font-medium">Brand guidelines</p><Textarea value={settings.brand} onChange={(e) => setSettings({ ...settings, brand: e.target.value })} placeholder="Voice, logo, fonts, do's & don'ts" className="min-h-16" /></div>
          </PopoverContent>
        </Popover>
        <div className="mx-1 h-5 w-px bg-border" />
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scrollbar-none">
          {QUICK.map((id) => {
            const on = types.includes(id);
            return (
              <Button key={id} size="sm" variant={on ? "default" : "ghost"} aria-pressed={on} onClick={() => toggle(id)} className={`h-8 shrink-0 gap-1.5 rounded-full border px-3 text-xs transition-[background-color,color,border-color,transform] duration-200 ease-fluid active:scale-95 ${on ? "border-transparent" : "bg-background/60 text-muted-foreground hover:border-foreground/20 hover:text-foreground"}`}>
                {(() => { const I = ICONS[id]; return I ? <I className="size-3.5" /> : null; })()}{outputType(id).label}
              </Button>
            );
          })}
        </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button size="sm" variant="ghost" aria-label="All design types" className={`h-8 shrink-0 gap-1 rounded-full border px-3 text-xs ${extra.length ? "border-primary text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {extra.length ? `+${extra.length} more` : "More"}<ChevronDown className="size-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="max-h-[min(420px,var(--radix-popover-content-available-height))] w-64 overflow-y-auto p-1.5">
              <Button variant="ghost" size="sm" onClick={() => setTypes(all ? [] : OUTPUT_TYPES.map((o) => o.id))} className="w-full justify-start px-2.5 text-xs">{all ? "Clear all" : "Select all"}</Button>
              <div className="my-1 h-px bg-border" />
              {OUTPUT_TYPES.map((o) => (
                <Button variant="ghost" key={o.id} aria-pressed={types.includes(o.id)} onClick={() => toggle(o.id)} className="w-full justify-between px-2.5 text-sm">
                  {o.label}{types.includes(o.id) && <Check className="size-3.5" />}
                </Button>
              ))}
            </PopoverContent>
          </Popover>
        <Button size="icon" variant="brand" className="size-10 shrink-0 rounded-full transition-transform duration-200 ease-fluid enabled:hover:-translate-y-0.5 enabled:hover:shadow-brand" disabled={!text.trim() || busy} onClick={send} aria-label="Generate"><ArrowUp className="size-4" /></Button>
      </div>
    </div>
    </div>
  );
}
