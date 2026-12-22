#!/usr/bin/env node
/**
 * Generates the share and case images, in the redesign's style:
 *   - covers: src/content/casos/covers/<slug>-portada.png (1200×675), for every case
 *   - Open Graph: public/og/casos/<slug>.png (1200×630), for published cases
 *   - default Open Graph: public/og-default.png (1200×630), with the portrait
 *   - icons: favicon-32x32, apple-touch-icon and the maskable web app icons, from the logo
 *
 * Run with `npm run images` after adding or editing a case. Uses sharp (bundled with
 * Astro) and the OFL fonts in scripts/fonts/ (TTF, because sharp can't read woff2).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const casesDir = join(root, 'src/content/casos');
const coversDir = join(casesDir, 'covers');
const ogDir = join(root, 'public/og/casos');
const ogDefault = join(root, 'public/og-default.png');
const portrait = join(root, 'src/assets/img/aldo.webp');

// fontconfig must know our fonts before sharp (libvips) loads.
const fontsConf = join(tmpdir(), 'portfolio-2027-fonts.conf');
writeFileSync(
  fontsConf,
  `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${join(
    root,
    'scripts/fonts',
  )}</dir><cachedir>${join(tmpdir(), 'portfolio-2027-fontcache')}</cachedir></fontconfig>`,
);
process.env.FONTCONFIG_FILE = fontsConf;
const { default: sharp } = await import('sharp');

// Redesign palette (src/styles/tokens.css).
const C = {
  petrol: '#064F6E',
  abismo: '#04293A',
  ecru: '#C2AE93',
  ecruDark: '#6C5C45',
  ecruLight: '#F2ECE2',
  sky: '#A7D4E4',
  skyLight: '#EEF6F9',
  ink: '#0A2B3A',
  muted: '#47606C',
  line: '#CBDAE0',
  surface: '#EEF6F9',
  ok: '#CDEBD8',
  okInk: '#0F4A2C',
};
const DISPLAY = 'Funnel Display';
const SANS = 'Funnel Sans';

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Minimal frontmatter reader for the flat fields this script needs. */
function readCase(file) {
  const raw = readFileSync(join(casesDir, file), 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const get = (key, indent = '') => {
    const m = fm.match(new RegExp(`^${indent}${key}:\\s*(.*)$`, 'm'));
    return m
      ? m[1]
          .trim()
          .replace(/^'(.*)'$/, '$1')
          .replace(/^"(.*)"$/, '$1')
      : undefined;
  };
  return {
    title: get('title'),
    slug: get('slug'),
    kind: get('kind'),
    metric: get('metric'),
    metricLabel: get('metricLabel'),
    visual: get('visual') ?? 'generic',
    draft: get('draft') === 'true',
    raceBefore: get('before', '  '),
    raceAfter: get('after', '  '),
  };
}

const text = (
  x,
  y,
  size,
  content,
  { weight = 400, fill = C.ink, family = SANS, anchor = 'start', spacing = 0 } = {},
) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(content)}</text>`;

const pill = (x, y, label, bg, fg, size = 15) => {
  const w = Math.round(label.length * size * 0.62 + size * 1.6);
  return `<rect x="${x}" y="${y}" width="${w}" height="${size * 2}" rx="${size}" fill="${bg}"/>${text(
    x + w / 2,
    y + size * 1.38,
    size,
    label,
    { weight: 600, fill: fg, anchor: 'middle' },
  )}`;
};

/** Mini visual on a white 600×340 card, origin (0, 0). Scale it with a <g transform>. */
const VW = 600;
const VH = 340;

function visual(c) {
  const rows = (items) =>
    items
      .map(([name, detail, tag, bg, fg], i) => {
        const y = 40 + i * 92;
        return `<rect x="36" y="${y}" width="528" height="70" rx="14" fill="${C.surface}"/>
          ${text(62, y + 43, 22, name, { weight: 600 })}
          ${detail ? text(290, y + 43, 20, detail, { fill: C.muted }) : ''}
          ${pill(420, y + 18, tag, bg, fg, 15)}`;
      })
      .join('');

  let body;
  switch (c.visual) {
    case 'race':
      body = `${text(48, 78, 22, `Antes · ${c.raceBefore ?? ''}`, { fill: C.muted })}
        <rect x="48" y="96" width="504" height="30" rx="15" fill="${C.ecru}"/>
        ${text(48, 184, 22, `Después · ${c.raceAfter ?? ''}`, { fill: C.muted })}
        <rect x="48" y="202" width="34" height="30" rx="15" fill="${C.petrol}"/>
        ${text(48, 290, 20, c.metricLabel ?? '', { fill: C.muted })}`;
      break;
    case 'gauge':
      body = `<circle cx="300" cy="170" r="110" fill="none" stroke="#2E9E5B" stroke-width="22"/>
        ${text(300, 196, 76, '100', { family: DISPLAY, weight: 600, fill: C.okInk, anchor: 'middle' })}`;
      break;
    case 'nodes':
      body = Array.from({ length: 12 }, (_, i) => {
        const cx = 80 + (i % 6) * 88;
        const cy = 120 + Math.floor(i / 6) * 100;
        return `<circle cx="${cx}" cy="${cy}" r="34" fill="${(i + 1) % 3 === 0 ? C.petrol : C.sky}"/>`;
      }).join('');
      break;
    case 'orders':
      body = rows([
        ['Almacén Rosa', '24 cajas', 'Despachado', C.ok, C.okInk],
        ['Don Pepe', '12 cajas', 'En bodega', C.skyLight, C.petrol],
        ['Kiosko Lily', '8 cajas', 'Nuevo', C.ecruLight, C.ecruDark],
      ]);
      break;
    case 'approvals':
      body = rows([
        ['Compra notebook', '', 'Aprobada', C.ok, C.okInk],
        ['Rendición de gastos', '', 'En revisión', C.skyLight, C.petrol],
        ['Vacaciones · 5 días', '', 'Pendiente', C.ecruLight, C.ecruDark],
      ]);
      break;
    case 'report':
      body = [
        ['Ventas', 0.82, C.petrol],
        ['Cobranza', 0.64, C.ecru],
        ['Stock', 0.45, C.sky],
      ]
        .map(([label, pct, color], i) => {
          const y = 76 + i * 84;
          return `${text(48, y + 22, 22, label, { fill: C.muted })}
            <rect x="180" y="${y}" width="372" height="30" rx="15" fill="${C.line}"/>
            <rect x="180" y="${y}" width="${372 * pct}" height="30" rx="15" fill="${color}"/>`;
        })
        .join('');
      break;
    default:
      body = [0.9, 0.7, 0.8, 0.5]
        .map(
          (p, i) =>
            `<rect x="48" y="${70 + i * 60}" width="${504 * p}" height="18" rx="9" fill="${C.line}"/>`,
        )
        .join('');
  }
  return `<rect x="0" y="16" width="${VW}" height="${VH}" rx="26" fill="#043A51" opacity="0.12"/>
    <rect x="0" y="0" width="${VW}" height="${VH}" rx="26" fill="#FFFFFF"/>${body}`;
}

const placed = (c, x, y, scale) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${visual(c)}</g>`;

function coverSvg(c) {
  const bg = ['orders', 'nodes', 'report'].includes(c.visual) ? C.skyLight : C.ecruLight;
  const scale = 1.45;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <rect width="1200" height="675" fill="${bg}"/>
    ${placed(c, (1200 - VW * scale) / 2, (675 - VH * scale) / 2, scale)}
  </svg>`;
}

/** Splits a title into lines of at most `max` characters. */
function wrap(title, max) {
  const lines = [];
  for (const word of title.split(' ')) {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The three-circle mark plus the name, top left, on a dark background. */
const brand = () => `<circle cx="96" cy="100" r="20" fill="#FFFFFF"/>
    <circle cx="120" cy="76" r="8" fill="${C.sky}"/>
    <circle cx="116" cy="118" r="12" fill="${C.ecru}"/>
    ${text(148, 110, 28, 'Operación Digital', { family: DISPLAY, weight: 600, fill: '#FFFFFF' })}`;

/** Case illustration, as on the home page: waiting-time circles or a drawn "100". */
function ogVisual(c) {
  if (c.visual === 'race') {
    const dots = Array.from({ length: 60 }, (_, i) => {
      const cx = 760 + (i % 10) * 38;
      const cy = 200 + Math.floor(i / 10) * 38;
      return `<circle cx="${cx}" cy="${cy}" r="15" fill="${C.ecru}"/>`;
    }).join('');
    return `${dots}<circle cx="760" cy="470" r="15" fill="${C.sky}"/>`;
  }
  if (c.visual === 'gauge') {
    return `<g transform="translate(700 210) scale(0.62)" fill="none" stroke="${C.sky}" stroke-width="44">
      <path d="M18 78 74 34v232"/><circle cx="252" cy="150" r="116"/><circle cx="540" cy="150" r="116"/></g>`;
  }
  return placed(c, 730, 190, 0.7);
}

/** Rendered width of a text run, in px (sharp has no text metrics, so render and trim). */
async function textWidth(content, size, family, weight) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${size * 2}">${text(10, size * 1.4, size, content, { family, weight, fill: '#000' })}</svg>`;
  const { info } = await sharp(Buffer.from(svg)).trim().toBuffer({ resolveWithObject: true });
  return info.width;
}

/** The metric in sky; "15 min → 15 s" gets a drawn arrow (Funnel has no arrow glyph). */
async function metricSvg(metric, y) {
  const style = { family: DISPLAY, weight: 600, fill: C.sky, spacing: -1.5 };
  const [from, to] = metric.split('→').map((part) => part.trim());
  if (!to) return text(80, y, 54, metric, style);
  const w = await textWidth(from, 54, DISPLAY, 600);
  const ax = 80 + w + 22;
  return `${text(80, y, 54, from, style)}
    <path d="M${ax} ${y - 19}h48M${ax + 34} ${y - 32}l14 13-14 13" fill="none" stroke="${C.sky}" stroke-width="5"/>
    ${text(ax + 48 + 22, y, 54, to, style)}`;
}

async function ogSvg(c) {
  const kindLabel = c.kind === 'demo' ? 'Demo' : 'Caso real';
  const lines = wrap(c.title, 20).slice(0, 3);
  const titleSvg = lines
    .map((line, i) =>
      text(80, 262 + i * 66, 60, line, {
        family: DISPLAY,
        weight: 600,
        fill: '#FFFFFF',
        spacing: -1.5,
      }),
    )
    .join('');
  const metricY = 262 + lines.length * 66 + 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${C.abismo}"/>
    ${brand()}
    ${pill(80, 160, kindLabel, C.sky, C.abismo, 16)}
    ${titleSvg}
    ${await metricSvg(c.metric ?? '', metricY)}
    ${text(80, metricY + 40, 22, c.metricLabel ?? '', { fill: '#BFD8E2' })}
    ${ogVisual(c)}
  </svg>`;
}

/** Default share image: the hero, with the headline and the portrait on its sky disc. */
async function ogDefaultImage() {
  const disc = { cx: 920, cy: 360, r: 220 };
  const headline = ['Convierto procesos', 'manuales en', 'aplicaciones simples', 'para pymes.'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${C.petrol}"/>
    <circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r + 40}" fill="none" stroke="${C.sky}" stroke-opacity="0.4" stroke-width="1.5"/>
    <circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r + 74}" fill="none" stroke="${C.sky}" stroke-opacity="0.4" stroke-width="1.5"/>
    <circle cx="${disc.cx + 196}" cy="${disc.cy - 186}" r="16" fill="${C.ecru}"/>
    <circle cx="${disc.cx}" cy="${disc.cy}" r="${disc.r}" fill="${C.sky}"/>
    ${brand()}
    ${headline
      .map((line, i) =>
        text(80, 250 + i * 70, 64, line, {
          family: DISPLAY,
          weight: 600,
          fill: '#FFFFFF',
          spacing: -2,
        }),
      )
      .join('')}
    ${text(80, 560, 24, 'Aplicaciones a medida para pymes en Chile', { fill: '#D9EBF2' })}
  </svg>`;

  // Portrait over the disc, cut like the hero: square top, round bottom.
  const width = Math.round(disc.r * 2 * 1.12);
  const photo = await sharp(portrait).resize({ width }).png().toBuffer();
  const { height } = await sharp(photo).metadata();
  const top = disc.cy + disc.r - height + 1;
  const left = Math.round(disc.cx - width * 0.46);
  const maskTop = disc.cy - disc.r * 1.28;
  const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <path transform="translate(${-left} ${-top})" d="M${disc.cx - disc.r} ${maskTop}H${disc.cx + disc.r}V${disc.cy}A${disc.r} ${disc.r} 0 0 1 ${disc.cx - disc.r} ${disc.cy}Z" fill="#fff"/>
  </svg>`;
  const cut = await sharp(photo)
    .composite([{ input: Buffer.from(mask), blend: 'dest-in' }])
    .png()
    .toBuffer();

  await sharp(Buffer.from(svg))
    .composite([{ input: cut, top: Math.round(top), left }])
    .png({ compressionLevel: 9, quality: 90 })
    .toFile(ogDefault);
  console.log('og-default.png');
}

mkdirSync(coversDir, { recursive: true });
mkdirSync(ogDir, { recursive: true });

const cases = readdirSync(casesDir)
  .filter((f) => f.endsWith('.md'))
  .map(readCase)
  .filter((c) => c.slug && c.title);

for (const c of cases) {
  await sharp(Buffer.from(coverSvg(c)))
    .png({ compressionLevel: 9, palette: true })
    .toFile(join(coversDir, `${c.slug}-portada.png`));
  if (!c.draft) {
    await sharp(Buffer.from(await ogSvg(c)))
      .png({ compressionLevel: 9, palette: true })
      .toFile(join(ogDir, `${c.slug}.png`));
  }
  console.log(`${c.slug}: cover${c.draft ? ' (draft, no OG image)' : ' + OG image'}`);
}

await ogDefaultImage();

/** PNG icons from the three-circle logo (public/favicon.svg is the same mark). */
async function icons() {
  const mark = (size, pad, bg) => {
    const scale = (size - pad * 2) / 28;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      ${bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : ''}
      <g transform="translate(${pad} ${pad}) scale(${scale})">
        <circle cx="11" cy="12" r="10" fill="${C.petrol}"/>
        <circle cx="23" cy="6" r="4" fill="${C.sky}"/>
        <circle cx="21" cy="21" r="6" fill="${C.ecru}"/>
      </g></svg>`;
  };
  const out = [
    ['favicon-32x32.png', 32, 1, null],
    ['apple-touch-icon.png', 180, 30, '#FFFFFF'],
    // Maskable: keep the mark inside the central 80% safe zone.
    ['icon-192.png', 192, 40, '#FFFFFF'],
    ['icon-512.png', 512, 106, '#FFFFFF'],
  ];
  for (const [name, size, pad, bg] of out) {
    await sharp(Buffer.from(mark(size, pad, bg)))
      .png({ compressionLevel: 9 })
      .toFile(join(root, 'public', name));
  }
  console.log('icons');
}

await icons();
