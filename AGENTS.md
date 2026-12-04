<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Awanc Design architecture
- Role checks accept only the caller's own user ID, except for trusted service callers; signup trigger execution is not granted to app users. Why: prevents role enumeration without disrupting admin policies or automatic signup.
- AI design generation runs through `src/lib/generate-job.server.ts`, called by the streaming, bearer-verified `/api/generate` route (heartbeats keep long jobs alive; the client checks the saved result if the connection drops) and `designs.functions.ts`; each attempt is saved on `designs.stage` so Retry repeats it exactly using helpers in `src/lib/ai/*.server.ts`; the model is configurable via `AWANC_MODEL`. Why: keeps the key and prompts server-side.
- Generated designs are a single React JSX file (`export default function App`) that may import only the libraries pinned in `src/lib/preview-runtime.ts` (react, lucide-react, framer-motion, recharts); the sandboxed preview (`preview-html.ts`, ES modules via import map + Tailwind v4) and the exported Vite project (`export.ts`) both read that file. Why: preview, validation and export always agree on one runtime, isolated from the app origin.
- Generation is two passes in `generate.server.ts`: an art-direction JSON spec (DIRECTION_PROMPT) then the build (BUILD_PROMPT + per-output-type OUTPUT_GUIDES), followed by a compile check, deterministic lucide icon-name fixes and up to two repair passes. Why: a committed, industry-specific direction gives far better designs than one pass, and broken code never reaches the user.
- Jobs run one at a time through the client queue in `src/lib/runner.ts`; each design's status and versions persist in `designs` / `design_versions`. Why: progressive, per-card results that survive navigation and reloads.
- The opening splash lives in `src/components/awanc/splash.tsx` (mounted once in `__root`, skipped via a sessionStorage flag read by an inline head script); the shared logo SVG and the slow-load `LogoLoader` live in `logo-mark.tsx`. Why: one mark source for splash and loaders, first paint covered without replaying on reloads.
- Splash shape transitions use browser-only raster correspondence in `splash-morph.ts`, sampling the shared SVG and the rendered word font. Why: the real logo colours transform into matching letter strokes without changing slow-screen loaders.
- Route guards read the local session (`getSession`), not `getUser`. Why: avoids a network round trip on every navigation; RLS still enforces access server-side.
- Enlarged viewers load the full project independently of library filters and derive version/progress slides through `viewer-slides.ts`. Why: unsaved variations and failed updates remain visible alongside previous designs.
- The authenticated shell links to /help; FAQs and owner-scoped support requests use a shared inbox, with replies managed at /admin/support under database-enforced admin policies. Why: private support stays inside the app without exposing a mailbox.
