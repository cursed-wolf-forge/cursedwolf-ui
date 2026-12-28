import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PALETTES = ['neutral', 'sunny'];
const THEMES = ['light', 'dark'];

/** Text needs 4.5, and anything that identifies a control needs 3. See rule 5.4. */
const PAIRS: [string, string, number][] = [
  ...['text', 'muted', 'accent-text', 'danger'].flatMap((role): [string, string, number][] =>
    ['background', 'surface', 'raised'].map((on) => [role, on, 4.5]),
  ),
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['on-danger', 'danger', 4.5],
  ['on-danger', 'danger-hover', 4.5],
  ['control-border', 'background', 3],
  ['control-border', 'surface', 3],
  ['focus', 'background', 3],
  ['focus', 'surface', 3],
];

for (const palette of PALETTES)
  for (const theme of THEMES) {
    // The operating system asks for the other theme, so this also shows that a forced one wins.
    test.describe(`${palette} ${theme}`, () => {
      test.use({ colorScheme: theme === 'dark' ? 'light' : 'dark' });

      test('every colour pair is readable', async ({ page }) => {
        await page.goto('./');
        const ratios = await page.evaluate(
          ({ palette, theme, pairs }) => {
            const probe = document.createElement('div');
            probe.dataset.palette = palette;
            probe.dataset.theme = theme;
            document.body.append(probe);
            const context = document.createElement('canvas').getContext('2d', {
              willReadFrequently: true,
            }) as CanvasRenderingContext2D;
            const luminance = (role: string) => {
              probe.style.color = `var(--cw-${role})`;
              context.fillStyle = getComputedStyle(probe).color;
              context.fillRect(0, 0, 1, 1);
              const [red = 0, green = 0, blue = 0] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
                const part = value / 255;
                return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
              });
              return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
            };
            return pairs.map(([front, back, needs]) => {
              const [dim = 0, bright = 0] = [luminance(front), luminance(back)].sort((a, b) => a - b);
              return { pair: `${front} on ${back}`, needs, ratio: (bright + 0.05) / (dim + 0.05) };
            });
          },
          { palette, theme, pairs: PAIRS },
        );
        expect(ratios).toHaveLength(PAIRS.length);
        expect(ratios.filter(({ ratio, needs }) => !(ratio >= needs))).toEqual([]);
      });
    });
  }

test('has no accessibility problems in any palette', async ({ page }) => {
  await page.goto('./');
  for (const palette of ['Neutral', 'Sunny kitchen'])
    for (const theme of ['Light', 'Dark']) {
      await page.getByRole('button', { name: palette, exact: true }).click();
      await page.getByRole('button', { name: theme, exact: true }).click();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(200);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
});

test('shows a slow save and ignores moves until it is done', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('Take 1 second to save').check();
  const up = page.getByRole('button', { name: 'Move Cupboard up' });
  const order = () => page.locator('#categories .cw-sortable-label').allTextContents();
  await up.click();
  await expect(page.locator('#categories')).toHaveAttribute('data-busy', 'true');
  await up.click();
  expect((await order()).indexOf('Cupboard')).toBe(3);
  await expect(page.locator('#categories')).toHaveAttribute('data-busy', 'false');
  await up.click();
  expect((await order()).indexOf('Cupboard')).toBe(2);
});

test('fits a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('dragging near the edge of the screen scrolls a long list', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('./');
  for (let count = 0; count < 15; count += 1) await page.getByRole('button', { name: 'Add an item' }).click();
  const first = page.getByRole('button', { name: 'Reorder Fruit and vegetables' });
  await first.evaluate((handle) => handle.scrollIntoView({ block: 'center' }));
  const box = await first.boundingBox();
  if (box === null) throw new Error('Not on screen');
  await page.mouse.move(box.x + 16, box.y + 16);
  await page.mouse.down();
  await page.mouse.move(box.x + 16, 650, { steps: 5 });
  await expect(page.locator('#categories [data-item-id]').last()).toBeInViewport({ ratio: 1 });
  await page.mouse.move(box.x + 16, 660, { steps: 2 });
  await page.mouse.up();
  await expect(page.locator('#categories .cw-sortable-label').last()).toHaveText('Fruit and vegetables');
});
