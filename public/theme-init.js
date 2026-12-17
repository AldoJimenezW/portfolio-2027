// Applies the saved (or system) theme before the first paint, so there's no flash.
// Loaded as a blocking, external script in <head> because the CSP forbids inline scripts.
// The key must match THEME_STORAGE_KEY in src/lib/theme.ts (checked by a test).
(function () {
  const storageKey = 'od-theme';
  let theme = null;
  try {
    theme = localStorage.getItem(storageKey);
  } catch {
    // Storage blocked: fall back to the system preference.
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();
