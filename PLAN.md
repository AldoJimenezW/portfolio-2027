# Plan: Portfolio Aldo Jimenez Wiehoff 2027

## Workflow

- Check @CLAUDE.md before every step.
- One step per prompt. Mark it `[x]` when done.
- Dont make commits , i will do it, after every step done. after the test and the build, send me a commit message sugestion.

## 0. Prerequisites (I do these myself, not Claude Code)

- [x] Node LTS installed with nvm (`nvm install --lts`), `node -v` works in WSL.
- [x] Git configured (`user.name`, `user.email`) and SSH key added to GitHub.
- [x] Empty GitHub repo `portfolio-2027` created and cloned to `~/workspace/portfolio-2027`.
- [x] `CLAUDE.md`, `PLAN.md` and `.gitignore` copied to the repo root.
- [x] `design/TestDesign.html` and `design/aldo.png` copied to the repo.
- [x] Vercel account created and linked to GitHub (deploy comes later).

## 1. Structure

### 1.1 Base

- [x] Create an Astro project in the repo root with the minimal template and TypeScript strict.
      Don't overwrite `CLAUDE.md`, `plan.md`, `.gitignore` or `design/`.
- [x] Add `.nvmrc` with the current Node version.
- [x] Create the folders from CLAUDE.md: `src/components/`, `src/content/casos/`,
      `src/styles/`, `public/img/`. Add a `.gitkeep` in the empty ones.
- [x] Set the site language to `es-CL` and the `site` URL placeholder in `astro.config.mjs`.
- [x] Add scripts in `package.json`: - `dev`, `build`, `preview` - `check`: `astro check` - `lint`: ESLint with the Astro and TypeScript plugins - `format`: Prettier with the Astro plugin - `test`: runs `check` + `lint` + Vitest
- [x] Add one Vitest smoke test (for example, a helper that formats CLP prices) so `npm run test` has something real to run.
      _Superseded (§14): the price helpers (`src/lib/format.ts`) were removed; other unit tests remain._
- [x] Replace the starter page with a minimal `index.astro` that says "Operación Digital — en construcción".
- [x] Add a short `README.md`: what the project is and how to run it.

**Done when:** `npm run dev` shows the placeholder page, and `npm run build` and `npm run test` pass with no errors or warnings.

### 1.2 Design tokens and fonts

- [x] `src/styles/tokens.css` with colors, type scale, spacing, radii and motion from CLAUDE.md, including dark mode.
- [x] Self-host Source Serif 4 and Inter (only the weights in use).
- [x] `src/styles/global.css`: reset, base typography, focus styles, `prefers-reduced-motion`.

**Done when:** a temporary test page shows the colors, both fonts and the type scale, in light and dark mode.

### 1.3 Base layout

- [x] `src/layouts/BaseLayout.astro`: `<head>` with title, description, Open Graph, favicon and fonts; theme script without flash.
- [x] `Nav` and `Footer` components, taken from `design/TestDesign.html`.

**Done when:** the placeholder page uses the layout, the nav and footer look like the prototype, and the theme toggle works and is remembered.

### 1.4 Security baseline
 
- [x] `vercel.json` with security headers on every route:
      - `Strict-Transport-Security: max-age=63072000; includeSubDomains`
      - `X-Content-Type-Options: nosniff`
      - `Referrer-Policy: strict-origin-when-cross-origin`
      - `Permissions-Policy`: camera, microphone, geolocation, payment, usb and interest-cohort disabled
      - `Cross-Origin-Opener-Policy: same-origin`
      - `Cross-Origin-Resource-Policy: same-origin`
      - `X-Frame-Options: DENY`
- [x] `Content-Security-Policy-Report-Only` with a strict policy: `default-src 'self'`, no `unsafe-inline` or `unsafe-eval` for scripts, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`, `upgrade-insecure-requests`. Use Astro's built-in CSP hashing if the installed version supports it; otherwise, no inline scripts at all.
- [x] Rule for the whole project: no inline `<script>` or `style=""` attributes, no `set:html` with untrusted content, external links use `rel="noopener noreferrer"`.
- [x] `public/.well-known/security.txt` (RFC 9116) with contact `mailto:aldojimenezw@gmail.com`, `Expires` one year ahead and `Preferred-Languages: es, en`.
 
**Done when:** `npm run build && npm run preview` serves the page with no CSP violations in the console, and the headers config is valid JSON.
 
---
 
## 2. Home page sections
 
Each section is one component in `src/components/`, based on `design/index.html`. All copy in Spanish (Chile), following the content rules in CLAUDE.md.
 
### 2.1 Hero (quién soy)
 
- [x] Greeting, H1 "Convierto procesos manuales en aplicaciones simples para pymes.", lead, two CTAs, three stats with counters.
- [x] Photo with `astro:assets` `<Image>`: AVIF/WebP, explicit `width`/`height`, `loading="eager"`, `fetchpriority="high"`, alt "Aldo Jiménez Wiehoff, Ingeniero Civil Informático".
- [x] Orbit circles as CSS (`aria-hidden="true"`), "Disponible para nuevos proyectos" badge.
- [x] Only one `<h1>` on the page.
 
**Done when:** the hero matches the prototype at 1440, 768 and 390 px, the photo is the LCP element and loads without layout shift.
 
### 2.2 Qué hago + live demo
 
- [x] Text, tech chips, link to the PDF portfolio.
- [x] Before/after demo (spreadsheet → app) as a component with its own small TS module.
- [x] Toggle buttons with `aria-pressed`; hidden view has `aria-hidden` and `inert`; autoplay stops on interaction and never runs with reduced motion.
- [x] Demo has an accessible name describing what it shows.
 
**Done when:** the demo loops, the toggle works with keyboard, and screen readers only read the visible state.
 
### 2.3 ¿Le suena familiar? + statement band
 
- [x] Four pains as a semantic `<ul>`, icons as inline SVG with `aria-hidden="true"`.
- [x] Petrol band with the statement and the "1 semana" stat.
 
**Done when:** matches the prototype and passes the automated accessibility test (step 6.2).
 
### 2.4 Servicios
 
- [x] Three-step ladder with durations and "desde" prices, formatted with the CLP helper from `src/lib/format.ts`.
- [x] Prices and durations come from one data file (`src/data/servicios.ts`), not hard-coded in markup.
 
**Done when:** changing a price in the data file updates the page, with a unit test for the data.

_Superseded (§14): the site no longer shows prices. Names, durations and copy still come from
`src/data/servicios.ts`; tests check that no price is published._
 
### 2.5 Casos (grid)
 
- [x] Bento grid fed by the case collection (step 3.1): 2 large + 4 small cards.
- [x] Filter tabs (Todos / Casos reales / Demos) with proper `tablist`/`tab` roles and arrow-key navigation.
- [x] Each card links to its page with a descriptive accessible name (not just "Ver caso").
- [x] Mini visuals are decorative (`aria-hidden="true"`).
 
**Done when:** the filter works with mouse and keyboard and every card links to an existing route.
 
### 2.6 Proceso
 
- [x] Four-step timeline as an ordered list (`<ol>`), fill animation on scroll, sticky intro on desktop.
 
**Done when:** the timeline reads in order with a screen reader and the animation is off with reduced motion.
 
### 2.7 Contacto (static part)
 
- [x] Primary actions: "Escríbeme por WhatsApp" (`https://wa.me/56962997159` with a prefilled message) and "Agenda una reunión" (calendar link from `src/data/contacto.ts`).
- [x] Email link.
- [x] Short form below ("¿Prefieres escribir?") with only: nombre, correo, proceso. UI only in this step; backend in section 4.
- [x] Every input has a `<label>`, `autocomplete`, inline error messages linked with `aria-describedby`, and an `aria-live` status area.
 
**Done when:** the section matches the prototype and the form shows validation errors without a backend.
 
---
 
## 3. Case study pages
 
### 3.1 Content collection
 
- [x] `src/content.config.ts` with a Zod schema for `casos`:
      `title`, `slug`, `summary` (max 155 chars, used as meta description), `kind` (`real` | `demo`),
      `metric`, `metricLabel`, `cover` (image), `coverAlt` (required, min 15 chars), `tech` (string[]),
      `demoUrl` (optional, URL), `order`, `draft` (boolean).
- [x] Build fails if `coverAlt` is missing or a `real` case contains the words "Forcast" or "Cloud And Digital" (custom check in a test).
 
**Done when:** an invalid case file makes `npm run build` or `npm run test` fail with a clear message.
 
### 3.2 Case page template
 
- [x] `src/pages/casos/[slug].astro`, based on `design/caso-fintech.html`: hero, before/after "race" animation, sticky table of contents, chapters (problema, qué hice, resultado, tecnologías), CTA, previous/next case.
- [x] Breadcrumb (Inicio › Casos › Title) as visible nav and as JSON-LD (step 5.2).
- [x] Drafts are excluded from the build and the sitemap.
 
**Done when:** the fintech case renders at `/casos/integracion-fintech` and matches the prototype.
 
### 3.3 Case content (me + Claude Code)
 
- [x] Fintech case with only the real facts; unknown details as `[PENDIENTE: ...]` and `draft: true` until I fill them in.
- [x] Course platform and university infrastructure cases (same rules).
- [x] Three demo cases, labeled "Demo", with `demoUrl` once the demos exist.
 
**Done when:** no published page contains `[PENDIENTE` (add a test that checks the build output).
 
---
 
## 4. Contact form backend — ELIMINADA

~~Endpoint `/api/contacto`, anti-spam with Turnstile, email with Resend.~~ Removed on 17 Dec 2026: I decided contact is only the Google Calendar booking link plus WhatsApp, email and LinkedIn, so the site is 100% static (no form, no endpoint, no adapter, no secrets).

---
 
## 5. SEO and metadata
 
### 5.1 Per-page metadata
 
- [x] Unique title and description for every page (home, each case, privacy, 404).
- [x] Home title: "Aldo Jiménez · Aplicaciones a medida para pymes en Chile" (adjust to ≤ 60 chars).
- [x] Open Graph images 1200×630: one for the home, one generated per case (build-time generation with Satori or a static template; ask before adding the dependency). Each with its `og:image:alt`.
- [x] Test that fails if any built page is missing title, description, canonical, `og:image` or `og:image:alt`, or has duplicate titles.
 
### 5.2 Structured data (JSON-LD)
 
- [x] Home: `Person` (Aldo, jobTitle, alumniOf UAI, sameAs LinkedIn and GitHub, image) and `ProfessionalService` (name "Operación Digital", areaServed Chile, serviceType, `makesOffer` with the three services and their "desde" prices in CLP).
      _Superseded (§14): `makesOffer` lists the three services without price fields._
- [x] Case pages: `Article` (headline, description, image, author, datePublished, dateModified) and `BreadcrumbList`.
- [x] Generated from data, rendered with `JSON.stringify` inside `<script type="application/ld+json">` (allowed by CSP via hash or as a non-executable script type).
- [ ] Validate with Google's Rich Results Test and validator.schema.org **(me)**.
 
### 5.3 Crawling and site files
 
- [x] `@astrojs/sitemap` (ask first), excluding drafts, `/api/*` and 404.
- [x] `public/robots.txt` allowing everything except `/api/`, with the sitemap URL.
- [x] Custom `404.astro` with links back to home and cases, `noindex`.
- [x] Favicons: SVG favicon, 32×32 PNG, 180×180 Apple touch icon, `site.webmanifest` with name, colors and icons.
- [x] Redirect `www` to the bare domain (or the reverse), only one canonical host.
 
### 5.4 On-page SEO
 
- [x] One `<h1>` per page and a logical heading order (no skipped levels). Add a test that checks the build output.
- [x] Natural Spanish phrases people search for: "automatización de procesos", "sistema a medida para pymes", "reemplazar Excel", "desarrollo de aplicaciones web en Chile". Use them in headings and copy where they fit; no keyword stuffing.
- [x] Descriptive internal links (home ↔ cases ↔ contact). No "haz clic aquí".
- [x] All images have meaningful file names (`aldo-jimenez-wiehoff.jpg`, `caso-fintech-portada.png`).
 
**Done when:** all SEO tests pass and Lighthouse SEO is 100 on home and one case page.
 
---
 
## 6. Accessibility
 
### 6.1 Alt text and media policy
 
- [x] Write the policy in CLAUDE.md:
      - Informative images: alt describes what matters in context, in Spanish, max ~125 chars, no "imagen de".
      - Decorative images and shapes: `alt=""` or `aria-hidden="true"`.
      - Screenshots of demos: alt says what the screen shows and why it matters.
      - Every `<svg>` icon is either `aria-hidden="true"` or has a `<title>`.
- [x] Audit every image on the site against the policy.
 
### 6.2 Automated checks
 
- [x] Playwright + `@axe-core/playwright` (approved 2026-12-17): test home, one case page, privacy and 404 at 1440 and 390 px (light and dark). Zero violations.
- [x] Playwright checks: no horizontal scroll at 390, 768 and 1440 px; mobile menu opens and closes with keyboard and focus returns; theme toggle persists; booking link opens `CALENDAR_URL` in a new tab; the demo doesn't autoplay with reduced motion. (No form anymore, so no form-error check.)
- [x] Separate `npm run test:e2e` script (builds and serves the production build), also run in GitHub Actions CI. Not part of `npm run test`, so that stays fast.
 
### 6.3 Manual checks (me)
 
- [ ] Navigate the whole site with keyboard only.
- [ ] Quick pass with a screen reader (NVDA on Windows or Orca).
- [ ] Zoom to 200% and check nothing breaks.
 
**Done when:** axe reports zero violations and Lighthouse Accessibility is 100.
 
---
 
## 7. Performance
 
- [x] All images through `astro:assets` with AVIF/WebP, explicit sizes, `loading="lazy"` except the hero photo.
- [x] Preload only the two critical font files.
- [x] JavaScript budget: under 30 KB gzipped on the home page. No framework runtime.
- [x] No layout shift: CLS < 0.05.
- [x] Lighthouse CI (ask first) in GitHub Actions with budgets: Performance ≥ 0.95, Accessibility = 1, Best Practices = 1, SEO = 1.
 
**Done when:** Lighthouse CI passes on every pull request.
 
---
 
## 8. Privacy and legal
 
- [ ] `/privacidad` page in plain Spanish: who is responsible (Aldo Jiménez Wiehoff), what data the form collects (name, email, message), why (answering the request), where it goes (my inbox via the email provider), how long it's kept, no sale or sharing, how to ask for access or deletion (email), analytics without cookies. Reference Ley 19.628 and the reform Ley 21.719. **(me)** review the final text, ideally with a lawyer.
- [x] Line under the form: "Usaré tus datos solo para responder tu mensaje. Ver política de privacidad." with the link.
- [x] Analytics: Vercel Web Analytics or another cookie-free option (ask first). No Google Analytics, no tracking pixels, so no cookie banner is needed.
- [x] No third-party embeds (YouTube, maps, chat widgets). Videos self-hosted or as a link.
 
**Done when:** the privacy page is linked from the footer and the form, and the browser shows zero cookies on the site.
 
---
 
## 9. Security hardening
 
- [ ] Switch `Content-Security-Policy-Report-Only` to enforced `Content-Security-Policy` after a week with no violations in preview.
- [ ] Add `report-to` / `report-uri` only if I set up a reporting endpoint (optional).
- [ ] GitHub **(me)**: branch protection on `main` (require PR + passing checks), secret scanning and push protection on, Dependabot alerts and security updates on.
- [x] `.github/dependabot.yml` for npm and GitHub Actions, weekly.
- [x] GitHub Actions workflow: install with `npm ci`, run `npm audit --audit-level=high`, `npm run test`, `npm run build`. Pin actions to commit SHAs; `permissions: contents: read`.
- [x] Commit `package-lock.json`; never use `npm install` in CI.
- [x] Review all external links and scripts: none load third-party JS except Turnstile.
 
**Done when:** Mozilla Observatory and securityheaders.com score A+ on the preview URL **(me)**, and CI is green.
 
---
 
## 10. Deploy and domain
 
### 10.1 Vercel (me + Claude Code)
 
- [ ] **(me)** Import the repo in Vercel (no env vars needed).
- [ ] Preview deployments protected (Vercel Authentication) so drafts aren't public.
- [ ] Confirm headers from `vercel.json` are applied in production.
 
### 10.2 Domain (me)
 
- [ ] Domain chosen: `aldojimenezw.ajpchile.com` (already set as `site`). Register/configure it.
- [ ] Point DNS to Vercel; HTTPS certificate active.
- [ ] Enable DNSSEC.
- [ ] CAA record allowing only the certificate authority Vercel uses.
- [ ] After a month stable: add `preload` to HSTS and submit to hstspreload.org.
 
### 10.3 Search engines (me)
 
- [ ] Google Search Console: verify the domain, submit the sitemap.
- [ ] Bing Webmaster Tools: import from Search Console.
- [ ] Update LinkedIn, GitHub profile and CV with the site URL.
 
**Done when:** the site is live on the domain with HTTPS, A+ headers, and the sitemap is accepted.
 
---
 
## 11. Launch checklist
 
- [x] No `[PENDIENTE` in production. No draft cases published.
- [x] All links work (add a link checker to CI).
- [ ] "Agenda una reunión" opens the Google Calendar booking page in production.
- [ ] Lighthouse 100/100/100/100 on home and one case (mobile and desktop).
- [ ] Open Graph preview checked when sharing on WhatsApp and LinkedIn.
- [ ] Privacy page reviewed.
- [x] PDF portfolio uploaded and linked.
- [ ] Backup: repo on GitHub.
 
## 12. After launch
 
- [ ] Monthly: review Dependabot PRs, `npm audit`, Search Console coverage and Core Web Vitals.
- [ ] Every 6 months: renew `security.txt` `Expires`, review the privacy page, refresh cases.
- [ ] Before 15 Oct 2027: review the privacy page against Ley 21.719 when it comes into force.

---

## 13. Redesign (December 2026)

The approved redesign (static HTML/CSS/JS prototype) replaced the first design. Branch `rediseno`.

- [x] Base: GSAP + ScrollTrigger from npm (`src/scripts/motion.ts`), Funnel Display/Sans self-hosted,
      old fonts removed, new tokens and global styles, Nav with `<dialog>` menu, Footer, theme toggle kept.
- [x] Hero, Qué hago (pinned before/after scene), Dolores and new Sobre mí section (PDF on Google Drive).
- [x] Servicios in UF (6 / 22 / 3 per month), JSON-LD `priceCurrency: CLF`.
      _Superseded (§14): prices removed._
- [x] Casos from the collection; "Leer el caso" links to `/casos/<slug>/`.
- [x] Proceso with a sticky viewer; Contacto with the booking clock, WhatsApp and copy-email.
- [x] Case pages, `/privacidad/` (legal text unchanged) and 404 in the panel style (`ficha.css`).
- [x] SEO: production domain, regenerated share images, covers and icons.
- [x] Checks: build, unit tests, e2e with axe (also with motion on), Lighthouse 100/100/100/100
      on home, a case and privacy. Dimmed scroll text raised to WCAG contrast minimums.
- [x] Prototype folder `rediseno/` deleted after the migration.

---

## 14. Copy: Levantamiento and no public prices (December 2026)

Branch `mejora-textos`. These decisions replace earlier steps that mention prices or "Auditoría".

- [x] The first service is called "Levantamiento de Procesos" (was "Auditoría de Procesos").
- [x] The Levantamiento says that processes are diagrammed and documented, and that the client
      receives the diagrams, the documentation and a plan with the estimated saving.
- [x] No prices on the site: no amounts in copy, meta tags, Open Graph or JSON-LD. The note says
      each client gets a proposal with scope, timeline and value. Hiring the Sistema a Medida
      discounts the value of the Levantamiento.
- [x] `design/TestDesign.html` marked as a historical prototype (its copy and prices are outdated).

## 15. Temporary npm overrides (December 2026)

- [x] `package.json` has `overrides` for `svgo` (`css-select` ^7.0.0, `css-what` ^8.1.0,
      `domutils` ^4.1.2) so `npm audit --audit-level=high` passes. They reach us through
      astro → svgo → css-select. These versions need Node ≥ 20.19 (CI uses `.nvmrc`).
- [ ] **Temporary:** remove these `overrides` when `svgo` updates its own dependencies to these
      versions or newer. Check with `npm ls css-select css-what domutils` and `npm audit` after
      removing them.
