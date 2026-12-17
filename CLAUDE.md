# Portfolio – Aldo Jiménez Wiehoff – 2027

Personal portfolio and business site for "Operación Digital", my freelance practice.
I build custom web apps that replace manual processes
for Chilean SMEs (pymes). The site must get visitors to book a
"Auditoría de Procesos" or contact me.

## Me and my setup

- I program on Ubuntu on WSL2, using herdr and Claude Code.
- Repo path: `~/workspace/portfolio-2027`.
- Node version is managed with nvm (see `.nvmrc`). Don't install global packages.

## Stack

- Astro + TypeScript (strict). Static site + one serverless endpoint `/api/contacto`
  (`@astrojs/vercel` adapter, `prerender = false` only there), deployed to Vercel.
- Contact form: Resend for email, Cloudflare Turnstile for anti-spam. Secrets only in env vars
  (see `.env.example`), read through `astro:env`.
- Plain CSS with custom properties (design tokens in `src/styles/tokens.css`). No Tailwind.
- No UI framework unless a step in `plan.md` says so. Small interactions use vanilla TS.
- Don't add dependencies without asking me first. Say what it's for and its size.

## Project structure

- `src/pages/` – routes (`index.astro`, `casos/[slug].astro`)
- `src/components/` – one component per section (Hero, QueHago, Dolores, Servicios, Casos, Proceso, Contacto, Footer)
- `src/content/casos/` – case studies as Markdown (content collection)
- `src/styles/` – tokens and global styles
- `public/img/` – images (optimized, WebP/JPG)
- `design/` – reference prototypes (`TestDesign.html`). Read them for design intent; don't copy code blindly.
- `plan.md` – the step-by-step plan. Source of truth for what to build next.

## Design system

- Colors: petrol `#064F6E` (primary), ecru light `#F2ECE2` (soft backgrounds),
  ecru `#C2AE93` (accents), sky `#A7D4E4` (secondary), ink `#1B2B33` (text),
  muted `#5B686D`. Palette: Sanzo Wada, combination 167.
- Type: Source Serif 4 for headings, Inter for body. Self-host the fonts.
- Motif "Orbits": solid circles of different sizes that bleed off edges. Only in the hero,
  around the photo, and in the contact section.
- Left-aligned section headings. Avoid identical card grids; each section has its own layout.
- Motion: one load sequence in the hero, subtle reveals, counters, timeline fill.
  Always respect `prefers-reduced-motion`.
- Dark mode via `data-theme` on `<html>`.

## Content rules

- All visible copy is in Spanish (Chile), "tú" form, plain language for business owners.
- Never invent metrics, clients, testimonials or project details. If something is unknown,
  leave a visible placeholder like `[PENDIENTE: ...]` and tell me.
- Real cases are anonymized: never name Forcast or Cloud And Digital.
- Real case facts: fintech SDK integration cut operation creation from 13–15 min to 10–15 s;
  course platform scored 100 in Lighthouse; university Kubernetes cluster of 12 nodes.
  Do not mention cost-reduction percentages.
- Demo projects must be labeled "Demo" everywhere.
- Prices (CLP, gross): Auditoría from $250.000, Sistema a Medida from $900.000,
  Soporte Evolutivo from $120.000/month.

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
- `npm run build` – production build (pages in `dist/client/`)
- `npm run preview` – serves the build with the `vercel.json` headers (no `/api`; use dev for that)
- `npm run images` – regenerates case covers and Open Graph images
- `npm run test` – checks (type check, lint, tests)

## Workflow

- Before starting, read `plan.md` and the step I name in my prompt.
- Do only the step I told you in the prompt. Don't get ahead of yourself.
- If the step is ambiguous, ask before writing code.
- When you finish:
  1. Run `npm run build` and `npm run test`.
  2. If both pass, mark the step as done in `plan.md`.
  3. Give me a short summary of what changed and a commit message (Conventional Commits, in English).
- Don't make commits or push yourself.
- If something requires `sudo`, don't run it: give me the command and I'll run it myself.
- Never commit or print secrets. Keys go in `.env` (already in `.gitignore`).
