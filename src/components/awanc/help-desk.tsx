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

// Change this one line to point the helpdesk somewhere else.
const HELPDESK_EMAIL = "helpdesk@awanc.dev";

function pageName() {
  const path = typeof window === "undefined" ? "" : window.location.pathname;
  if (path.startsWith("/p/")) return "Design";
  if (path.startsWith("/library")) return "Library";
  if (path.startsWith("/admin")) return "Admin";
  if (path.startsWith("/auth")) return "Sign in";
  if (path === "/studio" || path === "/") return "Studio";
  return path || "App";
}

function diagnostics() {
  const page = typeof window === "undefined" ? "" : window.location.href;
  const browser = typeof navigator === "undefined" ? "" : navigator.userAgent;
  return `Page: ${page}\nBrowser: ${browser}\nTime: ${new Date().toISOString()}`;
}

export function HelpDesk() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  const message = note.trim();
  const body = `${message ? `${message}\n\n` : ""}${diagnostics()}`;
  const mailto = `mailto:${HELPDESK_EMAIL}?subject=${encodeURIComponent(`Help request — ${pageName()}`)}&body=${encodeURIComponent(body)}`;

  async function copyDiagnostics() {
    try {
      await navigator.clipboard.writeText(`${message ? `${message}\n\n` : ""}${diagnostics()}`);
      toast("Copied", { description: "Page details are on your clipboard." });
    } catch {
      toast.error("Couldn't copy — select the text and copy it yourself.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Helpdesk"
          className="size-9 rounded-full border border-input/60 bg-card/60 text-muted-foreground backdrop-blur-md hover:bg-secondary hover:text-foreground"
        >
          <LifeBuoy className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl italic">Need a hand?</DialogTitle>
          <DialogDescription>
            Tell us what happened and we&rsquo;ll pick it up from there. Include a design name or a
            screenshot if you have one.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          autoFocus
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          placeholder="What went wrong, and what did you expect?"
          className="resize-none rounded-xl"
        />
        <p className="text-xs text-muted-foreground">
          Writes to <span className="font-medium text-foreground">{HELPDESK_EMAIL}</span> from your
          email app, with the page you&rsquo;re on attached.
        </p>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="ghost" onClick={copyDiagnostics}>
            <Copy className="size-3.5" />
            Copy details
          </Button>
          <Button asChild variant="brand" className="gap-2">
            <a href={mailto} onClick={() => setOpen(false)}>
              <Mail className="size-3.5" />
              Send to helpdesk
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
