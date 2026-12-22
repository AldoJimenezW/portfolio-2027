import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { expectedStatus, PAGES, VIEWPORTS } from './pages';

/**
 * axe-core (WCAG 2.0–2.2 A and AA, plus best practices) on every page, at desktop and
 * mobile width, in light and dark theme. Zero violations: fix the code, never disable rules.
 * Reduced motion so reveal and count-up animations are already in their final state.
 */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const viewport of [VIEWPORTS.desktop, VIEWPORTS.mobile]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`axe @ ${viewport.width}px, ${colorScheme}`, () => {
      test.use({ viewport, colorScheme, reducedMotion: 'reduce' });

      for (const { name, path } of PAGES) {
        test(`${name} has no accessibility violations`, async ({ page }) => {
          const response = await page.goto(path);
          expect(response?.status()).toBe(expectedStatus(path));
          await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);

          const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
          const summary = violations.map((v) => ({
            rule: v.id,
            impact: v.impact,
            help: v.help,
            targets: v.nodes.map((n) => n.target.join(' ')),
          }));
          expect(summary).toEqual([]);
        });
      }
    });
  }
}

/**
 * With motion on, scroll effects dim text that is not being read yet (the "Sobre mí"
 * sentence, inactive process steps). Those dimmed states must still meet contrast.
 * Runs after the hero load sequence, at the top of the page, as Lighthouse sees it.
 */
for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe with motion @ ${VIEWPORTS.desktop.width}px, ${colorScheme}`, () => {
    test.use({ viewport: VIEWPORTS.desktop, colorScheme, reducedMotion: 'no-preference' });

    test('home dimmed text keeps contrast', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveClass(/js-mov/);
      await page.waitForTimeout(2500); // hero load sequence

      const { violations } = await new AxeBuilder({ page })
        .withRules(['color-contrast'])
        .exclude('.hero')
        .analyze();
      const targets = violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')));
      expect(targets).toEqual([]);
    });
  });
}
