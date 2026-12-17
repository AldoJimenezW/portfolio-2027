#!/usr/bin/env node
/**
 * Generates the case images from src/content/casos/*.md:
 *   - covers: src/content/casos/covers/<slug>-portada.png (1200×675), for every case
 *   - Open Graph: public/og/casos/<slug>.png (1200×630), for published cases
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

const C = {
  petrol: '#064F6E',
  ecru: '#C2AE93',
  ecruDark: '#6C5C45',
  ecruLight: '#F2ECE2',
  sky: '#A7D4E4',
  skyLight: '#E6F2F7',
  ink: '#1B2B33',
  muted: '#5B686D',
  line: '#E4DED3',
  surface: '#FAF7F2',
  ok: '#DDEFE3',
  okInk: '#1E5B33',
};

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
  { weight = 400, fill = C.ink, family = 'Inter', anchor = 'start', spacing = 0 } = {},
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
        ${text(300, 196, 76, '100', { family: 'Source Serif 4', weight: 600, fill: C.okInk, anchor: 'middle' })}`;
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

function ogSvg(c) {
  const kindLabel = c.kind === 'demo' ? 'Demo' : 'Caso real';
  const lines = wrap(c.title, 20).slice(0, 3);
  const titleSvg = lines
    .map((line, i) =>
      text(80, 250 + i * 68, 58, line, { family: 'Source Serif 4', weight: 600, spacing: -0.5 }),
    )
    .join('');
  const metricY = 250 + lines.length * 68 + 60;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${C.ecruLight}"/>
    <circle cx="102" cy="104" r="22" fill="${C.petrol}"/>
    <circle cx="124" cy="126" r="13" fill="${C.ecru}"/>
    <circle cx="129.5" cy="87.5" r="7.7" fill="${C.sky}"/>
    ${text(160, 116, 24, 'OPERACIÓN DIGITAL', { weight: 600, spacing: 4 })}
    ${pill(80, 156, kindLabel, c.kind === 'demo' ? C.skyLight : '#FFFFFF', c.kind === 'demo' ? C.petrol : C.ecruDark, 16)}
    ${titleSvg}
    ${text(80, metricY, 52, c.metric ?? '', { family: 'Source Serif 4', weight: 600, fill: C.petrol })}
    ${text(80, metricY + 40, 22, c.metricLabel ?? '', { fill: C.muted })}
    ${placed(c, 730, 190, 0.7)}
  </svg>`;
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
    await sharp(Buffer.from(ogSvg(c)))
      .png({ compressionLevel: 9, palette: true })
      .toFile(join(ogDir, `${c.slug}.png`));
  }
  console.log(`${c.slug}: cover${c.draft ? ' (draft, no OG image)' : ' + OG image'}`);
}
