import { expect, test } from '@playwright/test';
import { expectedStatus, PAGES, SMALL_PHONE, VIEWPORTS } from './pages';

/**
 * No horizontal scroll and no button wrapping to two lines at the reference widths and on
 * the narrowest phones, after every reveal has run.
 */
for (const viewport of [...Object.values(VIEWPORTS), SMALL_PHONE]) {
  test.describe(`layout @ ${viewport.width}px`, () => {
    test.use({ viewport });

    for (const { name, path } of PAGES) {
      test(`${name} has no horizontal scroll`, async ({ page }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(expectedStatus(path));

        // Scroll to the bottom in steps so scroll-triggered reveals and orbits are in place.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 50));
          }
        });
        await page.waitForTimeout(600);

        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scrollWidth, `page is ${scrollWidth}px wide in a ${clientWidth}px viewport`).toBe(
          clientWidth,
        );
      });

      test(`${name} keeps every button label on one line`, async ({ page }) => {
        await page.goto(path);
        const wrapped = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.btn')]
            .filter((btn) => btn.getClientRects().length > 0)
            .filter((btn) => {
              const range = document.createRange();
              range.selectNodeContents(btn);
              const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
              return lines.size > 1;
            })
            .map((btn) => btn.textContent?.trim()),
        );
        expect(wrapped).toEqual([]);
      });
    }
  });
}
