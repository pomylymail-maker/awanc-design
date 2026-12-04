"""Run after signing in with lovable auth-session as a test administrator.

Uses a real browser session, never simulated claims, and changes no data.
"""
import asyncio
import json
import subprocess

from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto("http://localhost:8080/studio", wait_until="networkidle")
        own_id = await page.evaluate("""async () => {
            const { supabase } = await import('/src/integrations/supabase/client.ts');
            const { data } = await supabase.auth.getSession();
            return data.session?.user.id;
        }""")
        assert own_id, "A real signed-in session is required"
        # User IDs are not credentials; never log the session or other user details.
        result = subprocess.run([
            "lovable", "supabase", "query", "--json",
            f"SELECT user_id FROM public.user_roles WHERE role = 'admin' AND user_id <> '{own_id}'::uuid LIMIT 1",
        ], check=True, capture_output=True, text=True)
        rows = json.loads(result.stdout)["rows"]
        assert rows, "A different existing administrator is required"
        target_id = rows[0]["user_id"]
        checks = await page.evaluate("""async ({ownId, targetId}) => {
            const { supabase } = await import('/src/integrations/supabase/client.ts');
            const own = await supabase.rpc('has_role', {_user_id: ownId, _role: 'admin'});
            const other = await supabase.rpc('has_role', {_user_id: targetId, _role: 'admin'});
            return {own: own.data, other: other.data, failed: Boolean(own.error || other.error)};
        }""", {"ownId": own_id, "targetId": target_id})
        assert not checks["failed"], "Role checks failed to execute"
        assert checks["own"] is True, "Administrator own-role check must succeed"
        print("PASS: administrator own-role check preserved")
        assert checks["other"] is False, "Other account roles must not be disclosed"
        print("PASS: other account role probing denied")
        await browser.close()


asyncio.run(main())