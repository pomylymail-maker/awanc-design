import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { supportRequestsQuery } from "@/lib/support";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

export function SupportInbox({ userId }: { userId?: string }) {
  const qc = useQueryClient();
  const query = useQuery(supportRequestsQuery(userId));
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  async function reply(id: string, close = false) {
    const text = drafts[id]?.trim() ?? "";
    if (!close && !text) return;
    setBusy(id);
    const { error } = await supabase.from("support_requests").update(close ? { status: "closed" } : { reply: text, status: "replied" }).eq("id", id);
    setBusy(null);
    if (error) { toast.error("Couldn't save the reply. Try again."); return; }
    await qc.invalidateQueries({ queryKey: ["support-requests"] });
    toast.success(close ? "Request closed" : "Reply sent");
  }
  if (query.isPending) return <p role="status" className="py-6 text-sm text-muted-foreground">Loading requests…</p>;
  if (query.isError) return <div className="py-6"><p className="text-sm text-destructive">Couldn't load requests.</p><Button variant="ghost" onClick={() => query.refetch()}><RefreshCw />Try again</Button></div>;
  if (!query.data.length) return <div className="flex items-center gap-3 py-8 text-muted-foreground"><MessageSquare className="size-5" /><p className="text-sm">No support requests yet.</p></div>;
  return <Accordion type="single" collapsible>
    {query.data.map((request) => <AccordionItem key={request.id} value={request.id}>
      <AccordionTrigger className="gap-4 hover:no-underline">
        <span className="min-w-0 flex-1"><span className="block break-words">{request.subject}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{new Date(request.created_at).toLocaleDateString()}</span></span>
        <span className={`shrink-0 text-xs font-normal ${request.status === "replied" ? "text-cobalt" : "text-muted-foreground"}`}>{request.status === "open" ? "Awaiting reply" : request.status === "replied" ? "Replied" : "Closed"}</span>
      </AccordionTrigger>
      <AccordionContent>
        <p className="whitespace-pre-wrap break-words leading-relaxed text-muted-foreground">{request.message}</p>
        {request.reply && <div className="mt-5 border-l-2 border-cobalt pl-4"><p className="mb-2 text-xs font-medium text-cobalt">Awanc support</p><p className="whitespace-pre-wrap break-words leading-relaxed">{request.reply}</p></div>}
        {!userId && <div className="mt-5 space-y-3">
          <label className="block text-xs font-medium" htmlFor={`reply-${request.id}`}>Reply</label>
          <Textarea id={`reply-${request.id}`} value={drafts[request.id] ?? request.reply} maxLength={5000} onChange={(e) => setDrafts((d) => ({ ...d, [request.id]: e.target.value }))} />
          <div className="flex gap-2"><Button disabled={busy !== null || !drafts[request.id]?.trim()} onClick={() => reply(request.id)}>{busy === request.id ? <Loader2 className="animate-spin" /> : <Send />}Send reply</Button><Button variant="ghost" disabled={busy !== null || request.status === "closed"} onClick={() => reply(request.id, true)}>Close request</Button></div>
        </div>}
      </AccordionContent>
    </AccordionItem>)}
  </Accordion>;
}