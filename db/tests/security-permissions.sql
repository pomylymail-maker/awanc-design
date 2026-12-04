-- Run each SELECT independently through the read-only database query command.
-- Each result must contain exactly one row with passed = true.
-- These checks read privileges and schema only; role-access.py tests actual callers.
SELECT 'anonymous role checks denied' AS test,
  NOT has_function_privilege('anon', 'public.has_role(uuid, public.app_role)', 'EXECUTE') AS passed;

SELECT 'authenticated own-role checks allowed' AS test,
  has_function_privilege('authenticated', 'public.has_role(uuid, public.app_role)', 'EXECUTE') AS passed;

SELECT 'signup helper unavailable to ordinary callers' AS test,
  NOT has_function_privilege('anon', 'public.handle_new_user()', 'EXECUTE')
  AND NOT has_function_privilege('authenticated', 'public.handle_new_user()', 'EXECUTE') AS passed;

SELECT 'trusted service role checks preserved' AS test,
  has_function_privilege('service_role', 'public.has_role(uuid, public.app_role)', 'EXECUTE') AS passed;

SELECT 'automatic signup trigger enabled' AS test,
  EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid = 'auth.users'::regclass AND tgname = 'on_auth_user_created' AND tgenabled = 'O') AS passed;

SELECT 'all three relationship indexes exist' AS test,
  (SELECT count(*) = 3 FROM pg_indexes WHERE schemaname = 'public'
   AND indexname IN ('designs_project_id_idx', 'designs_message_id_idx', 'messages_project_id_idx')) AS passed;