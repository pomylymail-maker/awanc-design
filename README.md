# Awanc design

MASTER BUILD PROMPT — AWANC DESIGN

1. THE VISION

Build a beautiful, extremely polished, production-grade AI design generation platform called Awanc Design.

Brand tagline: "Exceptional design. Just ask."

Awanc Design is an AI-powered creative design studio that generates extraordinary user interfaces for websites, mobile apps, desktop apps, SaaS products, e-commerce stores, dashboards, portfolios, and virtually any digital product.

This should NOT feel like another generic AI website builder.

Think of it as combining:

- The simplicity and conversational experience of ChatGPT.
- The design precision and professionalism of Figma.
- The creative quality of the world's best digital design agencies.
- The AI-powered generation capabilities of modern app builders.

The fundamental purpose is simple:

A user describes what they want. Awanc transforms their idea into beautiful, distinctive, professional-grade, functioning UI designs and their corresponding code.

The product should feel sophisticated, remarkably simple, futuristic in capability, and incredibly easy to use.

---

2. THE PROBLEM AWANC SOLVES

Most AI UI generators suffer from the same problems:

- Generic designs that look like cryptocurrency landing pages.
- Excessive purple gradients, glowing elements, neon effects, and glassmorphism.
- Overcrowded sections with too much unnecessary text.
- Poor whitespace and inconsistent spacing.
- Repetitive layouts that look identical across different industries.
- Overused fonts and weak typography hierarchies.
- Uninspired component structures.
- Random cards, boring hero sections, and poorly designed navigation.
- Interfaces that look AI-generated instead of professionally art-directed.

Awanc must be fundamentally different.

Its designs should feel as though they were created by highly experienced product designers and creative directors working at elite design studios.

Every output should demonstrate thoughtful visual hierarchy, strong composition, excellent typography, balanced whitespace, purposeful colors, and real product usability.

A generated interface for a luxury jewelry brand should look completely different from a fintech dashboard, a modern productivity SaaS app, a children's educational app, or an architectural portfolio.

The AI must understand the context and generate an appropriate visual language, not reuse one template.

---

3. THE AWANC APPLICATION INTERFACE

Design Awanc itself as a minimalist, predominantly white, light-mode workspace.

Overall appearance

The interface should feel calm, elegant, spacious, premium, and exceptionally refined.

Use:

- Warm white or very light neutral background.
- Restrained charcoal text.
- Subtle gray borders.
- Minimal shadows.
- Beautiful typography such as Geist or Manrope.
- Consistent spacing using a deliberate spacing system.
- Light, tasteful animations.
- Soft corner radii.
- No excessive gradients, neon lighting, or decorative clutter.

The Awanc application interface should be deliberately understated because the AI-generated designs are the main attraction.

Main layout

Create a ChatGPT-inspired workspace, with Awanc's own distinct brand identity.

Left sidebar

A compact sidebar with:

- Awanc Design logo and wordmark.
- New Design button.
- Search projects.
- Recent conversations.
- Saved designs.
- Favorites.
- Settings.
- User profile at the bottom.

The sidebar should be collapsible.

Main workspace

A large, central workspace containing the conversation and generated UI outputs.

When the user first visits, show a beautiful empty state with:

"What will we design today?"

Subheading:

"From a single idea to an extraordinary interface."

Below this, show a few thoughtfully designed suggestion prompts, such as:

- Design a premium fashion storefront.
- Create a beautiful personal finance app.
- Build a modern SaaS dashboard.
- Design a minimalist architecture portfolio.

Do not clutter the empty state.

---

4. THE BOTTOM CHAT COMPOSER

The most important component is a sophisticated AI chat input positioned at the bottom of the main workspace.

It should resemble the ease of ChatGPT's composer while having an original visual design.

The text input should be large enough to type detailed design requests and expand naturally as the user writes.

Placeholder:

"Describe the interface you imagine..."

Include:

- Attachment button for uploading reference images.
- A Generate button with an elegant arrow icon.
- Multi-select design output controls.
- Additional advanced configuration controls.

Design output selection

Provide interactive, multi-select pill buttons inside or immediately attached to the composer.

The available options should include:

Core output types

- App Design
- Website Design
- Mobile Layout
- Desktop Layout
- Tablet Layout
- Dashboard
- Landing Page
- E-commerce Store
- SaaS Interface
- Portfolio
- Web Application
- Admin Panel

Users must be able to select one, several, or all output types.

Add a Select All action inside an expandable selector when appropriate, keeping the composer visually clean.

Additional preferences can be configured through a small settings or sliders icon:

- Light / Dark / Auto theme.
- Design personality: Minimal, Editorial, Luxury, Playful, Corporate, Experimental, or Auto.
- Visual density: Spacious, Balanced, or Compact.
- Color preferences.
- Optional reference images.
- Optional brand guidelines.

Do not overwhelm users with settings. The default experience should work beautifully using only a written prompt and one output selection.

Crucial behavior:

Every selected output type should generate its own individual design.

If the user chooses App Design and Website Design, generate two separate designs, not one generic combined design.

If they choose four output types, create four distinct design outputs.

---

5. MULTIPLE DESIGN GENERATION WORKSPACE

This is one of Awanc's defining features.

When the user submits a request, the AI should begin generating the selected designs in the main workspace.

Dynamic preview boxes

The workspace must react automatically to the number of designs requested.

If one design is requested:

Display one large, elegant preview box.

If two designs are requested:

Display two preview boxes, ideally side by side on a desktop screen.

If three or four designs are requested:

Display a responsive, beautifully spaced grid of design preview boxes.

If more are requested:

Continue the responsive grid with consistent sizing and spacing.

On small screens, stack the boxes appropriately.

During generation

Immediately create an empty preview box for every requested design.

Each box must show its own generation status.

For example:

- Preparing layout
- Developing visual direction
- Designing components
- Building interface
- Finalizing preview
- Ready

Use subtle animations, beautiful skeleton states, and restrained loading indicators.

Generate the designs progressively, one after another.

As soon as a design finishes, its actual interface should appear inside its assigned preview box, while remaining designs continue generating.

Never require the user to wait until all selected designs are completed before seeing the first result.

Already completed cards must remain usable while others are being generated.

The preview boxes should be living previews of real UI designs, not generic placeholder images.

Each design preview box

Every box should contain:

- The design's name.
- An output-type label.
- A high-fidelity preview of the actual generated interface.
- Current generation status when appropriate.
- An expand action.
- A small overflow menu for additional actions.

Use consistent card dimensions and spacing, with previews intelligently scaled to fit their containers.

Mobile outputs should be displayed in a mobile-shaped preview, while desktop websites should use appropriately sized desktop preview frames.

---

6. EXPANDED DESIGN VIEW

Clicking any generated design box should open a beautiful enlarged workspace.

Use a large modal or dedicated full-screen design viewer that gives the generated UI maximum available space.

The viewer should contain:

Top toolbar

- Design name.
- Back or close button.
- Device size selector.
- Regenerate button.
- Download or export action.
- Save action.

Center

- A large, interactive rendering of the selected generated design.
- Correct viewport dimensions.
- Scrolling inside the preview.
- Responsive resizing when supported.
- Working interactions for functional generated components.

Bottom toolbar

Place two prominent segmented buttons in a persistent bottom toolbar:

Preview | Code

These are critical.

Preview mode

Clicking Preview displays the actual generated interface at high fidelity.

Users should be able to interact with functional UI components where supported, scroll through sections, and inspect the design at different screen sizes.

Code mode

Clicking Code replaces the preview with a beautiful code viewer.

Show the actual source code responsible for rendering that design.

Provide:

- Syntax highlighting.
- File navigation when multiple files exist.
- Copy Code.
- Download Code.
- Supported framework and language information.

Use real, complete generated code rather than pseudocode or fabricated code snippets.

The code and preview must always represent the same interface.

Switching between Preview and Code should be immediate and should not discard the generated result.

---

7. THE AWANC AI DESIGN INTELLIGENCE

This is the most important part of the entire platform.

Build Awanc around a highly sophisticated design-generation pipeline.

The AI must behave like a combination of:

1. A world-class creative director.
2. A senior product designer.
3. A typography specialist.
4. A professional UX designer.
5. A senior frontend engineer.
6. A design-system architect.

Internal design process

For every generation request, perform the following reasoning internally.

Stage 1 — Understand the product

Analyze:

- Industry.
- Intended audience.
- Product purpose.
- Brand positioning.
- Visual expectations.
- Selected output type.
- Necessary product functionality.
- User-provided references.

Stage 2 — Establish a creative direction

Choose an appropriate:

- Visual identity.
- Typography system.
- Color palette.
- Spacing scale.
- Component language.
- Grid structure.
- Image direction.
- Information architecture.
- Interaction style.

Stage 3 — Create the interface

Generate the actual page or application design with carefully structured, purposeful content.

Stage 4 — Quality review

Evaluate the result for:

- Visual hierarchy.
- Typography.
- Layout consistency.
- Appropriate whitespace.
- Responsiveness.
- Accessibility.
- Contrast.
- Design originality.
- Functional correctness.
- Industry appropriateness.

Stage 5 — Deliver

Return a complete renderable UI, its corresponding code, and the metadata needed for previews.

Do not merely generate a textual description of what a UI might look like.

Hard design quality requirements

The AI must follow these principles:

Typography excellence

Use intentional font combinations appropriate to the industry and brand.

Do not use the same generic font and hierarchy for every output.

Typography must have well-balanced sizes, weights, line heights, letter spacing, and paragraph widths.

Perfect spacing

Use consistent spacing scales and intentional grids.

Avoid arbitrary margins and inconsistent card padding.

Visual restraint

No automatic neon effects, unnecessary glows, excessive glassmorphism, or generic purple-blue gradients.

Use decorative effects only when genuinely appropriate to the requested aesthetic.

Content discipline

Avoid long, meaningless marketing paragraphs and excessive placeholder copy.

Use concise, relevant, believable content with a strong visual hierarchy.

Unique design personality

Every industry deserves its own design language.

Avoid identical hero sections, three-card feature layouts, and repeated dashboard structures across unrelated requests.

Purposeful imagery

When imagery is useful, use relevant high-quality images or properly integrated image assets.

Never show broken images, arbitrary stock imagery, or irrelevant placeholders.

Functional interfaces

Buttons, tabs, navigation, forms, filters, and other supported components should behave appropriately rather than being purely decorative.

Real-world production quality

Generate designs that could realistically be refined and shipped by an established brand, startup, design agency, or major company.

---

8. INDUSTRY-SPECIFIC DESIGN EXCELLENCE

Awanc must excel across virtually every digital design category.

For example:

Luxury and fashion: Editorial grids, exceptional photography, expressive serif typography, refined spacing, elegant product presentations.

SaaS and B2B: Clean information architecture, clear navigation, excellent dashboards, professional component systems, high usability.

E-commerce: Outstanding product presentation, polished product cards, usable filters, intuitive shopping flows, effective product details.

Fintech: Trustworthy aesthetics, clear numerical hierarchy, excellent data visualizations, understandable account interfaces.

Healthcare: Accessible typography, reassuring visual language, clear information, intuitive patient and professional workflows.

Creative portfolios: Distinct art direction, expressive layouts, typography-driven visual identities, purposeful transitions.

Technology companies: Modern but restrained aesthetics, high information clarity, distinctive layouts, polished technical illustrations when appropriate.

Mobile applications: Thoughtful native-feeling layouts, accessible touch targets, beautiful navigation, correct safe areas, logical task flows.

Enterprise software: Highly functional tables, settings, navigation systems, filtering, multi-panel layouts, and professional data-heavy UX.

Also support education, architecture, food delivery, entertainment, travel, hospitality, productivity, fitness, real estate, AI products, social platforms, and other industries.

The AI should adapt automatically rather than force every request into one aesthetic.

---

9. CONVERSATIONAL DESIGN REFINEMENT

Awanc must work as a conversational design partner.

After generating results, users can write follow-up requests such as:

- "Make the first design more minimal."
- "Use a warmer color palette."
- "Give the mobile app a completely different navigation."
- "Make the typography feel more luxurious."
- "Generate a dark-mode version of the second design."
- "Redesign the product cards."
- "Make all the designs more editorial."

The AI should understand which design or designs the user refers to.

Maintain conversation history and design versions.

When editing one output, avoid accidentally modifying unrelated outputs.

Preserve the ability to return to previous versions.

Add Regenerate and Create Variation actions for individual designs.

Each regenerated result should be a meaningful new visual direction, not just a random color change.

---

10. TECHNICAL ARCHITECTURE

Build this as a real, working full-stack application rather than a static concept.

Use a modern React and TypeScript frontend with Tailwind CSS and a polished component system.

Use a backend suitable for secure AI requests, persistent conversations, generation jobs, saved designs, and generated artifacts.

Use an available AI provider integration through a secure server-side API or edge function. Make the generation provider configurable using environment variables.

Never expose private model API keys in browser code.

Generation engine requirements

For each request:

1. Capture the prompt, selected output types, visual preferences, and references.
2. Create one generation job per selected output.
3. Create exactly the corresponding number of preview cards.
4. Generate each output individually in the requested sequence.
5. Store the code, design metadata, progress, version, and generation status.
6. Update the relevant preview card when its output is completed.
7. Keep other cards and the conversation responsive.
8. Render the generated code safely in an isolated preview environment.
9. Allow users to inspect and export the complete code.

Use structured outputs and validation to reduce incomplete or malformed generated designs.

Provide a repair or retry process when code generation fails.

Do not display fabricated previews that do not correspond to real generated source code.

Use safe preview isolation and restrict untrusted code from accessing the application's main origin or sensitive credentials.

Project persistence

Store:

- User projects.
- Conversations.
- Design outputs.
- Code files.
- Generation settings.
- Design versions.
- Saved results.
- Generation status.

Reopening a project should restore the conversation and its previously generated designs.

Error handling

Handle failed generations gracefully with a clear Retry action on the affected card.

A failure in one design should not prevent the remaining requested designs from completing.

If the AI provider or backend credentials are not yet configured, present a clearly labeled setup or demo state. Do not pretend that a real AI generation has occurred.

---

11. INTERACTION AND ANIMATION QUALITY

Make the experience feel beautifully engineered.

Include subtle:

- Card reveal animations.
- Loading transitions.
- Preview fade-ins.
- Smooth modal expansion.
- Tab transitions.
- Sidebar animations.
- Button hover feedback.
- Resizing transitions.

Animations should be fast, elegant, and purposeful.

Avoid distracting bouncing, excessive motion, glowing effects, or unnecessarily elaborate transitions.

The product should feel premium because it is precise, not because it is visually loud.

---

12. RESPONSIVENESS

The entire Awanc workspace must work across desktop, tablet, and mobile.

On desktop, prioritize a large, comfortable design workspace.

On tablet, intelligently reduce card columns and adjust controls.

On mobile, allow the sidebar to collapse into a menu, stack generated previews vertically, keep the chat composer accessible, and make the expanded design viewer easy to operate.

Generated design previews must respect their intended target devices independently of the Awanc workspace's screen size.

---

13. IMPORTANT PRODUCT DETAILS

Implement these features:

- Create new project.
- Browse previous design conversations.
- Rename project.
- Select multiple output formats.
- Generate a design for each format.
- See generation progress per design.
- Expand individual previews.
- Switch between Code and Preview at the bottom.
- Copy generated code.
- Download code files.
- Save generated designs.
- Regenerate an individual design.
- Generate design variations.
- Ask conversational follow-up questions.
- Upload reference images.
- Change preview viewport sizes.
- View previous design versions.
- Retry unsuccessful generations.

Prioritize working functionality over decorative features.

---

14. WHAT THE FINAL EXPERIENCE SHOULD FEEL LIKE

Imagine a user visits Awanc Design.

They see a beautifully minimal white interface.

At the center is the heading:

"What will we design today?"

At the bottom is the thoughtfully crafted chat composer.

They type:

"Create a premium online fashion shopping experience inspired by contemporary luxury editorial design. Use expressive typography, beautiful imagery, generous whitespace, and a restrained neutral palette."

They select:

- Website Design
- Mobile Layout
- App Design

They click Generate.

Three elegant preview boxes immediately appear.

The first design begins generating.

Once finished, its beautiful, detailed website interface becomes visible in the first card.

The second design generates and appears in the next card.

Then the third.

The user clicks the website preview.

It expands into a large, immersive viewer.

At the bottom, two buttons are displayed:

Preview | Code

Preview shows the real interactive website.

Code displays the actual React source code for that specific design.

The user returns to the conversation and types:

"Make the mobile version feel even more luxurious, with larger imagery and simpler navigation."

Awanc understands which design to update, generates a refined version, and keeps the other results unchanged.

Everything feels effortless.

Everything is coherent.

Everything is beautifully designed.

---

15. FINAL BUILD DIRECTIVES

Do not create a generic SaaS landing page for Awanc.

Create the actual Awanc Design application workspace.

The application must prioritize:

1. A very simple and premium light-mode interface.
2. A powerful bottom-positioned conversational chat composer.
3. Multi-select output formats.
4. Dynamic preview cards based on the number of selected outputs.
5. Progressive generation, one design after another.
6. Large immersive design previews.
7. Bottom-positioned Code and Preview controls.
8. Professional, context-sensitive UI generation.
9. Working generation, persistence, and iteration flows.
10. An excellent user experience with production-quality implementation.

Build the core interface and fully working primary flow first. Then implement secondary features without compromising the main experience.

Do not substitute static sample designs for the actual generation pipeline.

Use carefully curated example content only for the initial empty state or an explicitly labeled demo mode.

The ambition for Awanc Design is to become a design tool that professionals genuinely want to use—not merely because it can generate interfaces quickly, but because the interfaces it creates are consistently exceptional.

Make the result visually outstanding, functionally coherent, and worthy of a serious professional software product.

Now build Awanc Design.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ec594117-644a-498c-bd8e-bfc9acb7820b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
