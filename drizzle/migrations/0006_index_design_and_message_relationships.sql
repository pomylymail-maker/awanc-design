CREATE INDEX IF NOT EXISTS designs_project_id_idx ON public.designs (project_id);
CREATE INDEX IF NOT EXISTS designs_message_id_idx ON public.designs (message_id);
CREATE INDEX IF NOT EXISTS messages_project_id_idx ON public.messages (project_id);