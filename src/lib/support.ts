import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const supportRequestSchema = z.object({
  subject: z.string().trim().min(1, "Add a subject." ).max(120),
  message: z.string().trim().min(1, "Tell us what happened.").max(5000),
});

export const supportRequestsQuery = (userId?: string) => queryOptions({
  queryKey: ["support-requests", userId ?? "admin"],
  refetchInterval: 30_000,
  queryFn: async () => {
    let query = supabase.from("support_requests").select("*").order("created_at", { ascending: false });
    if (userId) query = query.eq("user_id", userId);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
});

export const faqs = [
  { question: "Do I need to select a design format?", answer: "No. Leave the format options unselected and Awanc chooses from your prompt. Select formats when you want specific outputs or several designs at once." },
  { question: "Are my designs saved automatically?", answer: "Yes. Your designs are saved to your account automatically. Find them in All designs or your recent projects." },
  { question: "How do I change just one design?", answer: "Open the enlarged preview and send your changes in its follow-up bar. That request updates the selected design, not the other outputs in your project." },
  { question: "What is the difference between Retry and Variation?", answer: "Try again repeats the request that failed on the same design. Variation explores another direction, while keeping your previous design available." },
  { question: "What if generation loses its connection?", answer: "Awanc checks for a saved result if the connection drops. If the design shows an error, use Try again. If it keeps happening, send us a support request below." },
  { question: "Can I generate only a button or animation?", answer: "Yes. Describe the button or animation you want, or select its format. These outputs focus on the requested element rather than an entire website." },
  { question: "How do I download the code?", answer: "Open a design in the enlarged viewer and choose Export code. The Code tab shows the source used by the preview." },
  { question: "How do I sign in without a password?", answer: "Choose Google or enter your email to receive a sign-in code. A new account is created automatically if signups are open." },
];