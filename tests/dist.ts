/**
 * Built HTML pages (run `npm run build` first). With the Vercel adapter, pages go to
 * dist/client/; paths are given relative to it ("casos/x/index.html"). Empty when the
 * build is missing, so the build-output tests skip instead of failing on a fresh checkout.
 */
const builtPages = import.meta.glob<string>('../dist/client/**/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const htmlFiles = Object.entries(builtPages).map(([file, html]) => ({
  file: file.replace(/^\.\.\/dist\/(client\/)?/, ''),
  html,
}));
