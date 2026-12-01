import { useState } from "react";
import { Copy, LifeBuoy, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { HELPDESK_EMAIL, supportEmailLink } from "@/lib/support-contact";

function diagnostics() {
  const page = typeof window === "undefined" ? "" : window.location.origin + window.location.pathname;
  const browser = typeof navigator === "undefined" ? "" : navigator.userAgent;
  return `Page: ${page}\nBrowser: ${browser}\nTime: ${new Date().toISOString()}`;
}

export function HelpDesk() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  async function copyDiagnostics() {
    const message = note.trim();
    try {
      await navigator.clipboard.writeText(`${message ? `${message}\n\n` : ""}${diagnostics()}`);
      toast("Copied", { description: "Page details are on your clipboard." });
    } catch {
      toast.error("Couldn't copy — select the text and copy it yourself.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <TooltipProvider><Tooltip><TooltipTrigger asChild><DialogTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Helpdesk"
          className="size-11 rounded-full border border-input/60 bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <LifeBuoy className="size-4" />
        </Button>
      </DialogTrigger></TooltipTrigger><TooltipContent>Helpdesk</TooltipContent></Tooltip></TooltipProvider>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl italic">Need a hand?</DialogTitle>
          <DialogDescription>
            Contact us at {HELPDESK_EMAIL}.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label="Issue details"
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          placeholder="What went wrong, and what did you expect?"
          className="resize-none rounded-lg"
        />
        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="ghost" onClick={copyDiagnostics}>
            <Copy className="size-3.5" />
            Copy details
          </Button>
          <Button type="button" variant="brand" disabled={!note.trim()} onClick={() => {
            window.location.href = supportEmailLink(note, diagnostics());
          }}>
            <Mail className="size-3.5" />
            Open email app
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
