# Operación Digital — Portfolio 2027

Personal portfolio and business site for **Operación Digital**, Aldo Jiménez Wiehoff's
freelance practice building custom web apps for Chilean SMEs (pymes).

Built with [Astro](https://astro.build) and TypeScript (strict), plain CSS, static output
deployed to Vercel.

## Requirements

- Node version from `.nvmrc` (`nvm use`)

## Getting started

```sh
nvm use
npm install
npm run dev
```

## Scripts

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Local dev server at `http://localhost:4321`           |
| `npm run build`   | Production build to `dist/` (pages in `dist/client/`) |
| `npm run preview` | Serves the build with the `vercel.json` headers       |
| `npm run images`  | Regenerates case covers and OG images                 |
| `npm run check`   | Type-checks the project (`astro check`)               |
| `npm run lint`    | ESLint (Astro + TypeScript)                           |
| `npm run format`  | Formats the code with Prettier                        |
| `npm run test`    | Runs `check`, `lint` and the Vitest tests             |

## Project docs

- `CLAUDE.md` — project rules, stack and design system
- `PLAN.md` — step-by-step build plan
- `design/` — reference prototypes

## Contact form

The form posts to `/api/contacto`, the only server-rendered route. It needs these
environment variables (see `.env.example`), in `.env` locally and in Vercel:

| Variable                    | What it is                             |
| --------------------------- | -------------------------------------- |
| `RESEND_API_KEY`            | Resend API key (sending access only)   |
| `CONTACT_TO`                | Inbox that receives the messages       |
| `CONTACT_FROM`              | Sender on a domain verified in Resend  |
| `PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (public) |
| `TURNSTILE_SECRET_KEY`      | Cloudflare Turnstile secret key        |

Without them the site still builds; the endpoint answers 503 (no email) and, in
production, rejects every submission (no Turnstile). Test it with `npm run dev`:
`npm run preview` serves only the static pages.
