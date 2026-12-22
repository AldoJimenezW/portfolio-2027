import { describe, expect, it } from 'vitest';
import { htmlFiles } from './dist';

/**
 * JavaScript budget: under 60 KB gzipped on the home page. Raised from 30 KB for the
 * redesign (approved by Aldo on 2026-12-22): GSAP + ScrollTrigger alone are about 45 KB.
 */
const JS_BUDGET_GZIP = 60 * 1024;

const scripts = import.meta.glob<string>('../dist/**/*.js', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const scriptAt = (src: string) => Object.entries(scripts).find(([path]) => path.endsWith(src))?.[1];

async function gzipSize(text: string): Promise<number> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  return (await new Response(stream).arrayBuffer()).byteLength;
}

/** All same-origin scripts a page loads, following static imports between chunks. */
function pageScripts(html: string): string[] {
  const queue = [...html.matchAll(/<script[^>]*\bsrc="(\/[^"]+\.js)"/g)].map((m) => m[1] ?? '');
  const seen = new Set<string>();
  while (queue.length > 0) {
    const src = queue.pop() ?? '';
    if (seen.has(src)) continue;
    seen.add(src);
    const code = scriptAt(src) ?? '';
    for (const [, dep] of code.matchAll(/(?:import|from)\s*["']\.\/([^"']+\.js)["']/g)) {
      queue.push(src.replace(/[^/]+$/, dep ?? ''));
    }
  }
  return [...seen];
}

describe.skipIf(htmlFiles.length === 0)('performance budget (built HTML)', () => {
  it('ships less than 60 KB of gzipped JavaScript on the home page', async () => {
    const home = htmlFiles.find(({ file }) => file === 'index.html')?.html ?? '';
    const srcs = pageScripts(home);
    expect(srcs.length).toBeGreaterThan(0);
    let total = 0;
    for (const src of srcs) {
      const code = scriptAt(src);
      expect(code, `${src} not found in the build`).toBeDefined();
      total += await gzipSize(code ?? '');
    }
    expect(total).toBeLessThan(JS_BUDGET_GZIP);
  });

  it.each(htmlFiles)('$file preloads only the two critical fonts', ({ html }) => {
    const preloads = [...html.matchAll(/<link rel="preload"[^>]*as="font"[^>]*>/g)];
    expect(preloads).toHaveLength(2);
  });

  it.each(htmlFiles)('$file lazy-loads every image except the first', ({ html }) => {
    const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map(([img]) => img);
    imgs.slice(1).forEach((img) => expect(img).toContain('loading="lazy"'));
    imgs.forEach((img) => expect(img).toMatch(/width="\d+" height="\d+"/));
  });
});
