# Awanc Design — Build Plan

## What you'll get
A calm, warm-white AI design studio. You describe an interface, pick one or more output types, and Awanc generates a separate, real, working design for each, one after another, with live previews and the matching code.

## Screens
1. **Sign in**: email + password and Google. Each person gets a profile (name, avatar) and their own private projects.
2. **Workspace** (main screen, ChatGPT-style)
   - Collapsible left sidebar: Awanc logo, New Design, project search, recent projects, Saved, Favorites, Settings, profile. Becomes a slide-out menu on mobile.
   - Empty state: "What will we design today?" with the subheading and 4 suggestion prompts.
   - Conversation: your messages, then a grid of preview cards per request (1 large, 2 side by side, 3+ in a grid, stacked on mobile).
   - Bottom composer: grows as you type, attach reference images, output-type pills (12 types, multi-select, "Select all" in an expandable picker), settings popover (theme, personality, density, colors, brand notes), Generate arrow button.
3. **Design viewer** (full screen): name, close, device size (mobile/tablet/desktop), Regenerate, Variation, Save, Download, version picker. Bottom bar with **Preview | Code** toggle. Code view has file tabs, highlighting, Copy and Download.

## How generation works
- Each selected output type becomes its own job and its own card, shown instantly with live status ("Preparing layout" → "Developing visual direction" → … → "Ready").
- Jobs run one after another; each card shows its finished design as soon as it's done. A failed card shows Retry and doesn't stop the rest.
- The AI follows a strict art-direction brief (understand product → creative direction → build → self-review) with rules against generic gradients, neon, filler copy and repeated layouts, and picks fonts/palette per industry.
- Output is a complete self-contained React + Tailwind file. The preview renders exactly that code in a sandboxed frame that can't reach your account, so preview and code always match. Broken code gets one automatic repair attempt.
- Follow-ups ("make the mobile one more luxurious") are routed to the right design(s); only those get a new version, others stay untouched. Old versions stay available.
- If the AI isn't available, cards show a clear setup message, never fake designs.

## Look and feel
Warm white background, charcoal text, hairline gray borders, Geist font, soft radii, minimal shadows, quick fade/scale animations. Understated so the designs are the star.

## Technical details
- Lovable Cloud: auth (email + Google), tables `profiles`, `projects`, `messages`, `designs` (project, output type, title, status, favorite, saved), `design_versions` (code, metadata, prompt, version number), storage bucket for reference images. RLS scoped to owner, grants per table.
- Lovable AI Gateway, default `openai/gpt-6-astra` via Responses API, streamed, server-side only. Server functions: `planRequest` (routes follow-ups to target designs, names designs) and `generateDesign` (per job; structured JSON: title, fonts, palette, files[]). Client runs jobs sequentially and updates cards; status persisted so reload restores state. Model configurable via env var.
- Preview: sandboxed iframe (`sandbox="allow-scripts"`, no same-origin) loading React, ReactDOM, Babel standalone and Tailwind CDN, rendering the generated code; frame sized to target device and scaled to fit cards.
- Routes: `/auth`, `/_authenticated/` (new project), `/_authenticated/p/$projectId`, viewer as overlay with search param. Error handling per gateway rules (402/429 messages shown on the card).
- Download: single file or zip (JSZip).

## Order
1. Design system, layout, sidebar, composer, empty state.
2. Cloud, auth, tables.
3. Generation pipeline + cards + sandbox preview.
4. Viewer with Preview | Code, export, save, favorites.
5. Follow-ups, versions, regenerate, variations, references, rename/search.
