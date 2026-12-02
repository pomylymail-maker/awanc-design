CREATE TABLE public.support_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 subject text NOT NULL CHECK (char_length(trim(subject)) BETWEEN 1 AND 120),
 message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 5000),
 page text NOT NULL DEFAULT '' CHECK (char_length(page) <= 500),
 status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','replied','closed')),
 reply text NOT NULL DEFAULT '' CHECK (char_length(reply) <= 5000),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.support_requests TO authenticated;
GRANT UPDATE (status, reply) ON public.support_requests TO authenticated;
GRANT ALL ON public.support_requests TO service_role;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own requests or administer" ON public.support_requests FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Submit own requests" ON public.support_requests FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'open' AND reply = '');
CREATE POLICY "Admins reply to requests" ON public.support_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX support_requests_user_created ON public.support_requests (user_id, created_at DESC);