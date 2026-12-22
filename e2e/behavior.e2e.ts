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

    const link = page.locator('#contacto').getByRole('link', { name: /Elegir un horario/ });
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

test.describe('case cards', () => {
  test('the whole card opens the case, and the link name matches its text', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#casos article.case').first();
    const link = card.getByRole('link');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAccessibleName(/^Leer el caso: .+/);

    // Click near the top of the card (over the visual), away from the link text. The link's
    // ::after overlay must be what receives the click.
    const box = await card.boundingBox();
    const linkBox = await link.boundingBox();
    expect(box && linkBox && linkBox.y - box.y).toBeGreaterThan(100);
    await card.click({ position: { x: 40, y: 40 } });
    await expect(page).toHaveURL(/\/casos\/[a-z0-9-]+\/$/);
  });
});
