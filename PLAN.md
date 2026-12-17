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
- [x] Replace the starter page with a minimal `index.astro` that says "Operación Digital — en construcción".
- [x] Add a short `README.md`: what the project is and how to run it.

**Done when:** `npm run dev` shows the placeholder page, and `npm run build` and `npm run test` pass with no errors or warnings.

### 1.2 Design tokens and fonts

- [ ] `src/styles/tokens.css` with colors, type scale, spacing, radii and motion from CLAUDE.md, including dark mode.
- [ ] Self-host Source Serif 4 and Inter (only the weights in use).
- [ ] `src/styles/global.css`: reset, base typography, focus styles, `prefers-reduced-motion`.

**Done when:** a temporary test page shows the colors, both fonts and the type scale, in light and dark mode.

### 1.3 Base layout

- [ ] `src/layouts/BaseLayout.astro`: `<head>` with title, description, Open Graph, favicon and fonts; theme script without flash.
- [ ] `Nav` and `Footer` components, taken from `design/index.html`.

**Done when:** the placeholder page uses the layout, the nav and footer look like the prototype, and the theme toggle works and is remembered.
