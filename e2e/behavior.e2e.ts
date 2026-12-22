import { expect, test } from '@playwright/test';
import { CALENDAR_URL } from '../src/data/contacto';
import { THEME_STORAGE_KEY } from '../src/lib/theme';
import { VIEWPORTS } from './pages';

test.describe('mobile menu', () => {
  test.use({ viewport: VIEWPORTS.mobile });

  test('opens with Enter, closes with Escape and returns focus, keyboard only', async ({
    page,
  }) => {
    await page.goto('/');
    const button = page.locator('[data-menu-open]');
    const menu = page.getByRole('dialog', { name: 'Menú' });

    // Tab from the top of the page until the menu button has focus.
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      if (await button.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press('Enter');
    await expect(menu).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    // Focus moves into the menu.
    expect(await menu.evaluate((el) => el.contains(document.activeElement))).toBe(true);

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });
});

test.describe('theme toggle', () => {
  test.use({ colorScheme: 'light' });

  test('switches theme and remembers it after reload', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe('dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    // And back, on another page too.
    await toggle.click();
    await page.goto('/privacidad/');
    await expect(html).toHaveAttribute('data-theme', 'light');
  });
});

test.describe('booking link', () => {
  test('points to CALENDAR_URL and opens in a new tab', async ({ page, context }) => {
    // Never hit Google from the tests: answer the booking page with a stub.
    await context.route('https://calendar.app.google/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<title>Agenda</title>' }),
    );
    await page.goto('/');

    const link = page.locator('#contacto').getByRole('link', { name: /Agenda una reunión/ });
    await expect(link).toHaveAttribute('href', CALENDAR_URL);
    await expect(link).toHaveAttribute('target', '_blank');
    const rel = (await link.getAttribute('rel'))?.split(/\s+/) ?? [];
    expect(rel).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));

    const [popup] = await Promise.all([context.waitForEvent('page'), link.click()]);
    await popup.waitForLoadState();
    expect(popup.url()).toBe(CALENDAR_URL);
    expect(page.url()).toMatch(/\/$/);
  });
});

test.describe('before/after scene', () => {
  const scene = (page: import('@playwright/test').Page) => ({
    section: page.locator('#que-hago'),
    before: page.locator('#que-hago').getByRole('button', { name: 'Antes' }),
    after: page.locator('#que-hago').getByRole('button', { name: 'Después' }),
    dirtyRow: page.locator('#que-hago .sucia').first(),
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('is not pinned, never moves on scroll and the switch jumps between states', async ({
      page,
    }) => {
      await page.goto('/');
      const { section, before, after, dirtyRow } = scene(page);
      await expect(page.locator('html')).not.toHaveClass(/\bjs-mov\b/);
      const height = await section.evaluate((el) => el.getBoundingClientRect().height);
      expect(height).toBeLessThan((page.viewportSize()?.height ?? 0) * 1.5);

      // Starts on the finished app.
      await expect(after).toHaveAttribute('aria-pressed', 'true');
      await expect(dirtyRow).toHaveCSS('opacity', '0');

      // Scrolling through it changes nothing.
      await section.scrollIntoViewIfNeeded();
      await page.mouse.wheel(0, 600);
      await expect(after).toHaveAttribute('aria-pressed', 'true');

      await before.click();
      await expect(before).toHaveAttribute('aria-pressed', 'true');
      await expect(after).toHaveAttribute('aria-pressed', 'false');
      await expect(dirtyRow).toHaveCSS('opacity', '1');

      await after.click();
      await expect(after).toHaveAttribute('aria-pressed', 'true');
      await expect(dirtyRow).toHaveCSS('opacity', '0');
    });
  });

  test.describe('without reduced motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    // Control case: proves the check above would catch the scroll animation.
    test('is pinned and scrolling through it reaches "Después"', async ({ page }) => {
      await page.goto('/');
      const { section, before, after } = scene(page);
      await expect(page.locator('html')).toHaveClass(/\bjs-mov\b/);
      const height = await section.evaluate((el) => el.getBoundingClientRect().height);
      expect(height).toBeGreaterThan((page.viewportSize()?.height ?? 0) * 2.5);

      await section.scrollIntoViewIfNeeded();
      await expect(before).toHaveAttribute('aria-pressed', 'true');
      await after.click();
      await expect(after).toHaveAttribute('aria-pressed', 'true', { timeout: 10_000 });
    });
  });
});

test.describe('fintech ring', () => {
  const ring = (page: import('@playwright/test').Page) => {
    const figure = page.locator('[data-anillo]');
    return {
      figure,
      graphic: figure.getByRole('img', {
        name: 'El tiempo para crear una operación pasó de hasta 15 minutos a hasta 15 segundos',
      }),
      counter: figure.locator('[data-contador]'),
      arc: figure.locator('[data-arco]'),
      before: figure.getByText('Antes, hasta 15 minutos'),
      after: figure.getByText('Después, hasta 15 segundos'),
      caption: figure.getByText('El anillo completo representa 15 minutos.'),
    };
  };

  /** The final state: 0:15, a 6-unit arc (15 s of 900 s on a 360-unit ring) and the "after" label. */
  async function expectFinalState(page: import('@playwright/test').Page) {
    const { graphic, counter, arc, before, after, caption } = ring(page);
    await expect(graphic).toBeVisible();
    await expect(counter).toHaveText('0:15');
    await expect(arc).toHaveCSS('stroke-dasharray', '6px, 360px');
    await expect(after).toBeVisible();
    await expect(before).toBeHidden();
    await expect(caption).toBeVisible();
  }

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows the final state at once and never animates', async ({ page }) => {
      await page.goto('/');
      await expectFinalState(page);
      await ring(page).figure.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await expectFinalState(page);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('shows the final state', async ({ page }) => {
      await page.goto('/');
      await expectFinalState(page);
    });
  });

  test.describe('without reduced motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    // Control case: proves the checks above would catch the animated "before" state.
    test('starts full at 15:00 and empties once to the final state', async ({ page }) => {
      await page.goto('/');
      const { figure, counter, before } = ring(page);
      await expect(counter).toHaveText('15:00');
      await expect(before).toBeVisible();
      await figure.scrollIntoViewIfNeeded();
      await expectFinalState(page);
      // Plays only once: scrolling away and back leaves it at the end.
      await page.evaluate(() => window.scrollTo(0, 0));
      await figure.scrollIntoViewIfNeeded();
      await expect(counter).toHaveText('0:15');
    });
  });
});

test.describe('case links', () => {
  test('every "Leer el caso" link opens its case page', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('#casos').getByRole('link', { name: /^Leer el caso/ });
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(2);

    for (let i = 0; i < count; i++) {
      await page.goto('/');
      const link = page
        .locator('#casos')
        .getByRole('link', { name: /^Leer el caso/ })
        .nth(i);
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^\/casos\/[a-z0-9-]+\/$/);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await expect(page.locator('h1')).toHaveCount(1);
    }
  });
});

test.describe('process viewer', () => {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    test.describe(`with reducedMotion: ${reducedMotion}`, () => {
      test.use({ reducedMotion });

      test('shows the step being read', async ({ page }) => {
        await page.goto('/');
        const visor = page.locator('[data-visor]');
        const steps = page.locator('#proceso .paso');
        await expect(visor).toHaveAttribute('data-paso', '0');

        for (const i of [2, 3, 1]) {
          await steps.nth(i).evaluate((el) => el.scrollIntoView({ block: 'center' }));
          await expect(visor).toHaveAttribute('data-paso', String(i));
          await expect(steps.nth(i)).toHaveClass(/\bon\b/);
          await expect(page.locator('#proceso .paso.on')).toHaveCount(1);
        }
      });
    });
  }
});
