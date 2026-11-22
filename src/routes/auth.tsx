import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { AwancWordmark } from "@/components/awanc/logo";
import { toast } from "sonner";
import { FluidField, FluidWords } from "@/components/awanc/fluid-field";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Awanc Design" },
      { name: "description", content: "Sign in to Awanc Design to start designing." },
      { property: "og:title", content: "Sign in — Awanc Design" },
      { property: "og:description", content: "Exceptional design. Just ask." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const GoogleG = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => data.session && navigate({ to: "/studio", replace: true }));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => s && navigate({ to: "/studio", replace: true }));
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (res.error) { toast.error(res.error.message); return; }
    if (mode === "up" && !res.data.session) setSent(true);
  }

  async function oauth(p: "google" | "lovable") {
    const r = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin });
    if (r.error) toast.error(r.error.message ?? "Sign-in failed");
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-6">
      <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_45%,black_25%,transparent_85%)]"><FluidField /></div>
      <div className="grain absolute inset-0" />
      <div className="relative w-full max-w-sm animate-rise">
        <AwancWordmark />
        <h1 className="mt-10 text-4xl font-medium tracking-[-0.03em]"><FluidWords text="Exceptional" /><span className="animate-word font-display text-[1.12em] font-normal italic text-brand pr-1" style={{ animationDelay: "90ms" }}>design.</span><br /><FluidWords text="Just ask." delay={200} /></h1>
        <p className="mt-3 text-sm text-muted-foreground">{mode === "in" ? "Sign in to your studio." : "Create your studio account."}</p>
        {sent ? (
          <p className="mt-8 text-sm leading-relaxed">Check your inbox to confirm <b>{email}</b>, then come back to sign in.</p>
        ) : (
          <>
            <div className="mt-8 grid gap-2">
              <Button variant="outline" className="h-12 rounded-full border-foreground/10 bg-card/70 text-[14px] font-normal backdrop-blur-xl hover:bg-card" onClick={() => oauth("google")}><GoogleG />Continue with Google</Button>
              <Button variant="outline" className="h-12 rounded-full border-foreground/10 bg-card/70 text-[14px] font-normal backdrop-blur-xl hover:bg-card" onClick={() => oauth("lovable")}><LovableMark className="size-[18px]" />Continue with Lovable</Button>
            </div>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <form onSubmit={submit} className="grid gap-3">
              <Input className="h-12 rounded-full border-foreground/10 bg-card/70 px-5 backdrop-blur-xl" type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input className="h-12 rounded-full border-foreground/10 bg-card/70 px-5 backdrop-blur-xl" type="password" required minLength={6} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <Button variant="brand" className="group h-12 rounded-full text-[14px]" disabled={busy}>{busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}<ArrowRight className="transition-transform duration-500 ease-fluid group-hover:translate-x-1" /></Button>
            </form>
            <button className="mt-5 rounded-full px-3 py-1.5 text-sm text-muted-foreground underline-offset-4 transition-colors duration-300 hover:text-foreground hover:underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
              {mode === "in" ? "New to Awanc? Create an account" : "Already have an account? Sign in"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
