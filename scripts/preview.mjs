#!/usr/bin/env node
/**
 * Serves the static build (dist/client) with the headers, redirects and 404 handling
 * from vercel.json, so the CSP and headers can be checked locally before deploying.
 * The Vercel adapter doesn't support `astro preview`, hence this small server.
 * /api/* isn't served here: test the contact endpoint with `npm run dev`.
 *
 * Usage: npm run build && npm run preview   (PORT=4321 by default)
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = [join(root, 'dist/client'), join(root, 'dist')].find((dir) =>
  existsSync(join(dir, 'index.html')),
);
if (!dist) {
  console.error('No build found. Run `npm run build` first.');
  process.exit(1);
}

const vercel = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
const globalHeaders = (vercel.headers ?? [])
  .filter((rule) => rule.source === '/(.*)')
  .flatMap((rule) => rule.headers);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

/** Maps a URL path to a file inside dist, or null. Blocks path traversal. */
function resolveFile(pathname) {
  const decoded = decodeURIComponent(pathname);
  const target = normalize(join(dist, decoded));
  if (target !== dist && !target.startsWith(dist + sep)) return null;
  for (const candidate of [target, join(target, 'index.html'), `${target}.html`]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const port = Number(process.env.PORT ?? 4321);

createServer((req, res) => {
  for (const { key, value } of globalHeaders) res.setHeader(key, value);
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);

  let file;
  try {
    file = resolveFile(url.pathname);
  } catch {
    file = null;
  }

  const status = file ? 200 : 404;
  file ??= join(dist, '404.html');
  if (!existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404');
    return;
  }
  res.writeHead(status, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(req.method === 'HEAD' ? undefined : readFileSync(file));
}).listen(port, () => {
  console.log(`Preview of ${dist.replace(root, '')} at http://localhost:${port}/`);
});
