# Portfolio – Aldo Jiménez Wiehoff – 2027

Personal portfolio and business site for "Operación Digital", my freelance practice.
I build custom web apps that replace manual processes
for Chilean SMEs (pymes). The site must get visitors to book a
"Levantamiento de Procesos" or contact me.

## Me and my setup

- I program on Ubuntu on WSL2, using herdr and Claude Code.
- Repo path: `~/workspace/portfolio-2027`.
- Node version is managed with nvm (see `.nvmrc`). Don't install global packages.

## Stack

- Astro + TypeScript (strict). 100% static site, no endpoints or server code, no adapter;
  deployed to Vercel.
- Contact: no form. A Google Calendar booking link (`CALENDAR_URL` in `src/data/contacto.ts`),
  WhatsApp, email and LinkedIn. No secrets or env vars needed.
- Plain CSS with custom properties (design tokens in `src/styles/tokens.css`). No Tailwind.
- No UI framework unless a step in `plan.md` says so. Small interactions use vanilla TS.
- Motion uses GSAP + ScrollTrigger (npm), imported only through `src/scripts/motion.ts`.
  JS budget for the home: 60 KB gzip (`tests/performance.test.ts`).
- Don't add dependencies without asking me first. Say what it's for and its size.

## Project structure

- `src/pages/` – routes (`index.astro`, `casos/[slug].astro`)
- `src/pages/` also has `privacidad.astro` and `404.astro`
- `src/components/` – one component per home section (Hero, QueHago, Dolores, SobreMi, Servicios,
  Casos, Proceso, Contacto) plus Nav, Footer, Brand, Breadcrumb
- `src/content/casos/` – case studies as Markdown (content collection)
- `src/styles/` – tokens, global styles and `ficha.css` (panel style for case pages, privacy and 404)
- `src/assets/img/aldo.webp` – cut-out portrait with transparency, used through `astro:assets`
- `design/` – the first prototype (`TestDesign.html`), superseded by the December 2026 redesign.
  The current components are the design reference now.
- `plan.md` – the step-by-step plan. Source of truth for what to build next.

## Design system

- Colors (tokens in `src/styles/tokens.css`): petrol `#064F6E` (primary), abismo `#04293A`
  (deep petrol, dark bands), sky `#A7D4E4`, ecru `#C2AE93`, ecru light `#F2ECE2`,
  ink `#0A2B3A`, muted `#47606C`, alerta `#FF7452` (only for errors and mess).
  Palette: Sanzo Wada, combination 167.
- Type: Funnel Display for headings, Funnel Sans for body. Self-hosted variable woff2
  in `public/fonts/`; the TTFs in `scripts/fonts/` are only for generated images.
- Motif "Orbits": circles and orbit rings, in the hero, around the portrait, in "Sobre mí",
  the featured service and the contact clock.
- Left-aligned section headings. Each section has its own layout.
- Motion: hero load sequence and parallax, pinned before/after scene, word-by-word sentence,
  case visuals, process viewer, contact clock. Without JS or with `prefers-reduced-motion`,
  everything shows in its final state (motion styles only apply under `html.js-mov`).
- Dimmed text in scroll effects must still meet WCAG contrast (3:1 large, 4.5:1 body).
- Dark mode via `data-theme` on `<html>` (key `od-theme`, set early by `public/theme-init.js`);
  without a saved theme it follows the system.

## Content rules

- All visible copy is in Spanish (Chile), "tú" form, plain language for business owners.
- Never invent metrics, clients, testimonials or project details. If something is unknown,
  leave a visible placeholder like `[PENDIENTE: ...]` and tell me.
- Real cases are anonymized: never name Forcast or Cloud And Digital.
- Real case facts: fintech SDK integration cut operation creation from 13–15 min to 10–15 s;
  course platform scored 100 in Lighthouse; university Kubernetes cluster of 12 nodes.
  Do not mention cost-reduction percentages.
- Demo projects must be labeled "Demo" everywhere.
- No public prices: no amounts in the copy, meta tags, Open Graph or JSON-LD (no `price`,
  `priceRange` or `priceSpecification`). Each client gets a proposal with scope, timeline and value.
  Service copy lives in `src/data/servicios.ts`. The "UF 48" / "UF 12" amounts in the
  before/after demo are fictional demo data, not prices.
- The PDF portfolio is on Google Drive (`PORTFOLIO_PDF` in `src/lib/site.ts`), opened in a new tab.
- Production domain: https://aldojimenezw.ajpchile.com (`site` in `astro.config.mjs`).

## Quality bar

- Lighthouse 100 in performance, accessibility, best practices and SEO.
- Responsive at 1440, 768 and 390 px: no horizontal scroll, no clipped text, even margins.
- Semantic HTML, visible keyboard focus, alt text on every image, labels on every input.
- Every page has a title, meta description and Open Graph image.

## Alt text and media

- Informative images: `alt` says what matters in context, in Spanish, ~125 characters max,
  never "imagen de…" or "foto de…".
- Decorative images and shapes: `alt=""` or `aria-hidden="true"`.
- Demo screenshots: `alt` says what the screen shows and why it matters.
- Every `<svg>` icon is either `aria-hidden="true"` (on the `<svg>` itself) or has a `<title>`.
- Case covers need `coverAlt` (the schema enforces it); `tests/a11y.test.ts` checks the build.

## Security rules

- Security headers and the CSP live in `vercel.json`; `npm run preview` sends the same ones.
  The CSP has no `'unsafe-inline'`, so:
  - No inline `<script>`: use processed `<script>` blocks (bundled to files) or `<script is:inline src="...">`.
  - No `style=""` attributes and no inline `<style>`: use classes (Astro emits CSS as files).
  - No `set:html` with untrusted content.
- External links use `rel="noopener noreferrer"` (use `linkRel()` from `src/lib/links.ts`).
- Lint rules and `tests/security.test.ts` (checks `dist/` after a build) enforce these.

## Commands

- `npm run dev` – local server
- `npm run build` – production build (pages in `dist/`)
- `npm run preview` – serves the build with the `vercel.json` headers
- `npm run images` – regenerates case covers, Open Graph images (`og-default.png` too) and icons
- `npm run test` – checks (type check, lint, tests)
- `npm run test:e2e` – Playwright + axe on the built site (light/dark, with and without motion)
- Lighthouse: `npx --yes @lhci/cli@0.17.0 autorun` (CI runs it). In this WSL sandbox,
  chrome-launcher tries to write to the Windows temp folder; start Playwright's
  `chrome-headless-shell` with `--remote-debugging-port=9222` first and add
  `--collect.settings.port=9222`.

## Workflow

- Before starting, read `plan.md` and the step I name in my prompt.
- Do only the step I told you in the prompt. Don't get ahead of yourself.
- If the step is ambiguous, ask before writing code.
- When you finish:
  1. Run `npm run build` and `npm run test`.
  2. If both pass, mark the step as done in `plan.md`.
  3. Give me a short summary of what changed and a commit message (Conventional Commits, in English).
- Don't make commits or push yourself.
- When I do ask you to commit: no `Co-Authored-By` or any other Claude attribution in commit
  messages or PR descriptions. I'm the only author.
- If something requires `sudo`, don't run it: give me the command and I'll run it myself.
- Never commit or print secrets. Keys go in `.env` (already in `.gitignore`).
