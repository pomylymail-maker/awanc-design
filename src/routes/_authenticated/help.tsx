import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Loader2, Search, MessagesSquare } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { faqs, supportRequestSchema } from "@/lib/support";
import { SupportInbox } from "@/components/awanc/support-inbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/_authenticated/help")({
  head: () => ({ meta: [
    { title: "Help & support | Awanc Design" },
    { name: "description", content: "Find answers about designing with Awanc and get support inside your studio." },
    { property: "og:title", content: "Help & support | Awanc Design" },
    { property: "og:description", content: "Answers and personal support for your Awanc studio." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: HelpPage,
});

function HelpPage() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const visible = faqs.filter((f) => `${f.question} ${f.answer}`.toLowerCase().includes(search.toLowerCase()));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const parsed = supportRequestSchema.safeParse({ subject, message });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your request."); return; }
    setBusy(true); setError(""); setSent(false);
    const { error: failure } = await supabase.from("support_requests").insert({ ...parsed.data, user_id: user.id, page: window.location.pathname });
    setBusy(false);
    if (failure) { setError("Couldn't send your request. Please try again."); return; }
    setSubject(""); setMessage(""); setSent(true);
    await qc.invalidateQueries({ queryKey: ["support-requests"] });
    toast.success("Support request sent");
  }
  return <main className="mx-auto w-full max-w-5xl px-5 pb-16 pt-4 sm:px-8 sm:pt-8">
    <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground"><Link to="/studio"><ArrowLeft />Back to studio</Link></Button>
    <header className="mb-10 mt-8 border-b pb-8 sm:mb-12">
      <div className="mb-5 flex items-center gap-2 text-xs font-medium text-cobalt"><MessagesSquare className="size-4" />AWANC SUPPORT</div>
      <h1 className="font-display text-4xl sm:text-5xl">A little help. <span className="italic text-cobalt">A lot of possibility.</span></h1>
      <p className="mt-4 text-sm text-muted-foreground">Find an answer, or tell us what’s getting in your way.</p>
    </header>
    <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <section aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-lg font-medium">Frequently asked questions</h2>
        <div className="relative mb-3 mt-5"><Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><Input className="h-11 bg-secondary/50 pl-10" aria-label="Search FAQs" placeholder="Search for an answer" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <Accordion type="single" collapsible>{visible.map((f) => <AccordionItem value={f.question} key={f.question}><AccordionTrigger className="gap-4 leading-relaxed hover:no-underline">{f.question}</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">{f.answer}</AccordionContent></AccordionItem>)}</Accordion>
        {visible.length === 0 && <p className="py-6 text-sm text-muted-foreground">No answers found. Send us your question.</p>}
      </section>
      <div>
        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-lg font-medium">Talk to us</h2>
          <form onSubmit={submit} className="mt-5 space-y-4">
            <div className="space-y-2"><label htmlFor="support-subject" className="text-sm">Subject</label><Input id="support-subject" required maxLength={120} placeholder="What can we help with?" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11" /></div>
            <div className="space-y-2"><label htmlFor="support-message" className="text-sm">Your message</label><Textarea id="support-message" required maxLength={5000} rows={5} placeholder="Tell us what happened…" value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-36 resize-y" /></div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            {sent && <p role="status" className="text-sm text-cobalt">Request sent. Your reply will appear below.</p>}
            <Button type="submit" variant="brand" disabled={busy} className="h-11 w-full rounded-full">{busy ? <Loader2 className="animate-spin" /> : <ArrowUpRight />}{busy ? "Sending…" : "Send request"}</Button>
          </form>
        </section>
        <section className="mt-10 border-t pt-6" aria-labelledby="requests-heading"><h2 id="requests-heading" className="text-lg font-medium">Your requests</h2><SupportInbox userId={user.id} /></section>
      </div>
    </div>
  </main>;
}