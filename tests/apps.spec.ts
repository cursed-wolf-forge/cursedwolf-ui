// The same promises, checked in every kind of app.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { measureEffort } from './effort.ts';
import { collectProblems } from './problems.ts';

const problems = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  problems.set(page, collectProblems(page));
  await page.goto('./');
  await expect(page.locator('cw-sortable[data-ready="true"]')).toHaveCount(2);
});

test.afterEach(({ page }) => {
  expect(problems.get(page)).toEqual([]);
});

const list = (page: Page) => page.locator('cw-sortable').first();
const handle = (page: Page, name: string) => page.getByRole('button', { name: `Reorder ${name}` });

async function expectOrder(page: Page, order: string, moves: number) {
  await expect(page.locator('#order')).toHaveText(order);
  await expect(page.locator('#moves')).toHaveText(String(moves));
  const shown = list(page).locator('[data-item-id]');
  await expect(shown).toHaveCount(order.split(' ').length);
  expect(await shown.evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.itemId))).toEqual(
    order.split(' '),
  );
}

async function centre(target: Locator) {
  const box = await target.boundingBox();
  if (box === null) throw new Error('Not on screen');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function startDrag(page: Page, from: string, to: string) {
  const start = await centre(handle(page, from));
  const end = await centre(handle(page, to));
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x, (start.y + end.y) / 2, { steps: 4 });
  await page.mouse.move(end.x, end.y, { steps: 4 });
}

async function touchDrag(page: Page, from: string, to: string) {
  const { x, y } = await centre(handle(page, from));
  const end = await centre(handle(page, to));
  const session = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: number) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: at === undefined ? [] : [{ x, y: at }] });
  await touch('touchStart', y);
  for (let step = 1; step <= 6; step += 1) await touch('touchMove', y + ((end.y - y) * step) / 6);
  await touch('touchEnd');
}

test('buttons move an item once and keep focus', async ({ page }) => {
  const up = page.getByRole('button', { name: 'Move Frozen up' });
  await up.click();
  await expectOrder(page, 'vegetables dairy frozen bakery', 1);
  await expect(up).toBeFocused();
  await expect(list(page).getByRole('status')).toHaveText('Frozen moved to 3 of 4');
});

test('keys move an item once each and keep focus', async ({ page }) => {
  await handle(page, 'Vegetables').focus();
  await page.keyboard.press('ArrowDown');
  await expectOrder(page, 'dairy vegetables bakery frozen', 1);
  await expect(handle(page, 'Vegetables')).toBeFocused();
  await page.keyboard.press('End');
  await expectOrder(page, 'dairy bakery frozen vegetables', 2);
  await expect(handle(page, 'Vegetables')).toBeFocused();
  await page.keyboard.press('Home');
  await expectOrder(page, 'vegetables dairy bakery frozen', 3);
  await page.keyboard.press('ArrowUp');
  await expectOrder(page, 'vegetables dairy bakery frozen', 3);
});

test('dragging moves an item once, either way', async ({ page }) => {
  await startDrag(page, 'Vegetables', 'Bakery');
  await page.mouse.up();
  await expectOrder(page, 'dairy bakery vegetables frozen', 1);
  await startDrag(page, 'Frozen', 'Dairy');
  await page.mouse.up();
  await expectOrder(page, 'frozen dairy bakery vegetables', 2);
  await expect(list(page)).not.toHaveAttribute('data-dragging');
  await expect(list(page).locator('[style*="transform"]')).toHaveCount(0);
});

test('Escape cancels a drag', async ({ page }) => {
  await startDrag(page, 'Vegetables', 'Frozen');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expectOrder(page, 'vegetables dairy bakery frozen', 0);
  await expect(list(page).locator('[style*="transform"]')).toHaveCount(0);
});

test('a refused move changes nothing', async ({ page }) => {
  await page.getByLabel('Refuse moves').check();
  await startDrag(page, 'Vegetables', 'Frozen');
  await page.mouse.up();
  await expectOrder(page, 'vegetables dairy bakery frozen', 1);
  await expect(list(page).locator('[style*="transform"]')).toHaveCount(0);
  await expect(list(page).getByRole('status')).toHaveText('');
  await page.getByLabel('Refuse moves').uncheck();
  await page.getByRole('button', { name: 'Move Frozen up' }).click();
  await expectOrder(page, 'vegetables dairy frozen bakery', 2);
});

test('a change from outside during a drag cancels it safely', async ({ page }) => {
  await startDrag(page, 'Vegetables', 'Bakery');
  await page.getByRole('button', { name: 'Add first' }).evaluate((button: HTMLElement) => button.click());
  await expectOrder(page, 'drinks vegetables dairy bakery frozen', 0);
  await page.mouse.up();
  await expectOrder(page, 'drinks vegetables dairy bakery frozen', 0);
  await page.getByRole('button', { name: 'Move Frozen up' }).click();
  await expectOrder(page, 'drinks vegetables dairy frozen bakery', 1);
});

test('two lists stay separate, and still work after being removed and added again', async ({ page }) => {
  await page.getByRole('button', { name: 'Move Tuesday up' }).click();
  await expectOrder(page, 'vegetables dairy bakery frozen', 1);
  await expect(page.locator('cw-sortable').nth(1).locator('.cw-sortable-label')).toHaveText([
    'Tuesday',
    'Monday',
    'Wednesday',
  ]);
  for (let round = 0; round < 3; round += 1) {
    await page.getByRole('button', { name: 'Hide or show lists' }).click();
    await expect(page.locator('cw-sortable')).toHaveCount(0);
    await page.getByRole('button', { name: 'Hide or show lists' }).click();
    await expect(page.locator('cw-sortable[data-ready="true"]')).toHaveCount(2);
  }
  await page.getByRole('button', { name: 'Move Frozen up' }).click();
  await expectOrder(page, 'vegetables dairy frozen bakery', 2);
});

test('a busy button ignores a second press', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Save' });
  await save.click();
  await expect(save).toHaveAttribute('aria-busy', 'true');
  await save.click();
  await save.press('Enter');
  await expect(page.locator('#saves')).toHaveText('1');
  await expect(save).not.toHaveAttribute('aria-busy', { timeout: 4000 });
  await save.click();
  await expect(page.locator('#saves')).toHaveText('2');
});

test('moving the last item to the top by keyboard stays within its effort budget', async ({ page }) => {
  const effort = await measureEffort(page, async () => {
    for (let press = 0; press < 4; press += 1) await page.keyboard.press('Tab');
    await expect(handle(page, 'Frozen')).toBeFocused();
    await page.keyboard.press('Home');
    await expectOrder(page, 'frozen vegetables dairy bakery', 1);
  });
  expect(effort).toEqual({ actions: 1, fields: 0, characters: 0, focusMoves: 4, screensScrolled: 0 });
});

test('has no accessibility problems', async ({ page }) => {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe('on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });

  test('fits, has 44px targets and drags by touch', async ({ page }) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    for (const button of await page.locator('.cw-button:visible, .cw-icon-button:visible, .cw-segmented button').all()) {
      const box = await button.boundingBox();
      expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
    }
    await touchDrag(page, 'Vegetables', 'Bakery');
    await expectOrder(page, 'dairy bakery vegetables frozen', 1);
  });
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('moving the last item to the top by touch stays within its effort budget', async ({ page }) => {
    const effort = await measureEffort(page, async () => {
      await touchDrag(page, 'Frozen', 'Vegetables');
      await expectOrder(page, 'frozen vegetables dairy bakery', 1);
    });
    expect(effort).toEqual({ actions: 1, fields: 0, characters: 0, focusMoves: 0, screensScrolled: 0 });
  });
});
