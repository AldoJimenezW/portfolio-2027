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

| Command           | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Local dev server at `http://localhost:4321`     |
| `npm run build`   | Production build to `dist/`                     |
| `npm run preview` | Serves the build with the `vercel.json` headers |
| `npm run images`  | Regenerates case covers and OG images           |
| `npm run check`   | Type-checks the project (`astro check`)         |
| `npm run lint`    | ESLint (Astro + TypeScript)                     |
| `npm run format`  | Formats the code with Prettier                  |
| `npm run test`    | Runs `check`, `lint` and the Vitest tests       |

## Project docs

- `CLAUDE.md` — project rules, stack and design system
- `PLAN.md` — step-by-step build plan
- `design/` — reference prototypes

## Contact

There is no contact form and no server code: the site is 100% static. Visitors book a
20-minute call on Google Calendar (`CALENDAR_URL` in `src/data/contacto.ts`) or write by
WhatsApp, email or LinkedIn. No environment variables are needed.
