// The picker, stepper, switch, chips, tick row and load state, checked in every kind of app.
import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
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

const food = (page: Page) => page.getByRole('combobox', { name: 'Food' });
const options = (page: Page) => page.locator('cw-picker').getByRole('option');
const active = (page: Page) => page.locator('[data-active]');
const expectShopping = (page: Page, text: string) => expect(page.locator('#shopping')).toHaveText(text);

test('typing part of a name and Enter picks it', async ({ page }) => {
  await expect(food(page)).toHaveValue('Milk');
  await food(page).click();
  await expect(options(page)).toHaveCount(4);
  await expect(food(page)).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.type('on');
  await expect(options(page)).toHaveText([/Spring onion/, 'Onion', /Add on/]);
  await expect(active(page)).toHaveText('Onion');
  await expect(food(page)).toHaveAttribute('aria-activedescendant', (await active(page).getAttribute('id')) ?? '');
  await page.keyboard.press('Enter');
  await expectShopping(page, 'onion||4|false|false|true|false');
  await expect(food(page)).toHaveValue('Onion');
  await expect(food(page)).toBeFocused();
  await expect(food(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(options(page)).toHaveCount(0);
});

test('a picker ignores accents, and works by arrow keys and by pressing', async ({ page }) => {
  await food(page).fill('creme');
  await options(page).filter({ hasText: 'Crème' }).click();
  await expectShopping(page, 'creme||4|false|false|true|false');
  await expect(food(page)).toHaveValue('Crème fraîche');
  await page.keyboard.press('ArrowDown');
  await expect(active(page)).toHaveText(/Crème/);
  await page.keyboard.press('ArrowDown');
  await expect(active(page)).toHaveText(/Spring onion/);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(active(page)).toHaveText(/Milk/);
  await page.keyboard.press('Enter');
  await expectShopping(page, 'milk||4|false|false|true|false');
});

test('leaving a picker or pressing Escape puts the choice back', async ({ page }) => {
  await food(page).fill('zzz');
  await page.keyboard.press('Escape');
  await expect(food(page)).toHaveValue('Milk');
  await food(page).fill('spr');
  await page.keyboard.press('Tab');
  await expect(food(page)).toHaveValue('Milk');
  await expect(options(page)).toHaveCount(0);
  await food(page).fill('ONION');
  await page.keyboard.press('Tab');
  await expect(food(page)).toHaveValue('Onion');
  await expectShopping(page, 'onion||4|false|false|true|false');
});

test('a picker adds a new name, which can then be found', async ({ page }) => {
  await food(page).fill('Basil');
  await expect(options(page)).toHaveText([/Add Basil/]);
  await page.keyboard.press('Enter');
  await expectShopping(page, 'basil||4|false|false|true|false');
  await expect(food(page)).toHaveValue('Basil');
  await food(page).fill('bas');
  await expect(options(page)).toHaveText(['Basil', /Add bas/]);
});

test('a picker in a dialog: Escape closes only the list, and an optional choice can be cleared', async ({ page }) => {
  await page.getByRole('button', { name: 'Choose shop' }).click();
  const shop = page.getByRole('combobox', { name: 'Shop' });
  await shop.fill('q');
  await expect(page.getByText('No matches')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText('No matches')).toBeHidden();
  await expect(page.getByRole('dialog')).toBeVisible();
  await shop.fill('mar');
  await page.keyboard.press('Enter');
  await expectShopping(page, 'milk|market|4|false|false|true|false');
  await shop.fill('');
  await page.keyboard.press('Tab');
  await expectShopping(page, 'milk||4|false|false|true|false');
  await expect(shop).toHaveValue('');
});

test('a stepper steps, types and stays in range', async ({ page }) => {
  const servings = page.getByLabel('Servings', { exact: true });
  await page.getByRole('button', { name: 'Servings: one more' }).click();
  await expect(servings).toHaveValue('5');
  await page.getByRole('button', { name: 'Servings: one less' }).click();
  await page.getByRole('button', { name: 'Servings: one less' }).click();
  await expectShopping(page, 'milk||3|false|false|true|false');
  await servings.press('ArrowUp');
  await expect(servings).toHaveValue('4');
  await servings.fill('');
  await expect(servings).toHaveValue('');
  await page.keyboard.type('1a2');
  await expect(servings).toHaveValue('12');
  await servings.press('ArrowUp');
  await expect(servings).toHaveValue('12');
  await servings.fill('99');
  await servings.press('Tab');
  await expect(servings).toHaveValue('12');
  await servings.fill('');
  await servings.press('Tab');
  await expect(servings).toHaveValue('1');
  await expectShopping(page, 'milk||1|false|false|true|false');
});

test('switch, chips and tick row tell the app', async ({ page }) => {
  await page.getByRole('switch', { name: 'Remind me' }).check();
  await page.getByRole('button', { name: 'Quick' }).click();
  await expect(page.getByRole('button', { name: 'Quick' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Remove Vegetarian' }).click();
  await expect(page.getByText('Vegetarian')).toHaveCount(0);
  await page.getByText('2 loaves').click();
  await expect(page.getByRole('checkbox', { name: /Bread/ })).toBeChecked();
  await expectShopping(page, 'milk||4|true|true|false|true');
});

test('a load can be empty, loading, failed and ready', async ({ page }) => {
  await page.getByRole('button', { name: 'Find offers' }).click();
  await expect(page.getByText('Loading offers')).toBeVisible();
  await expect(page.getByText('Could not load offers.')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Half price basil')).toBeVisible();
});

test('picking and ticking stay within their effort budgets', async ({ page }) => {
  const none = { actions: 0, fields: 0, characters: 0, focusMoves: 0, screensScrolled: 0 };
  await food(page).scrollIntoViewIfNeeded();
  const pick = await measureEffort(page, async () => {
    await food(page).click();
    await page.keyboard.type('on');
    await page.keyboard.press('Enter');
    await expectShopping(page, 'onion||4|false|false|true|false');
  });
  expect({ ...pick, screensScrolled: 0 }).toEqual({ ...none, actions: 1, fields: 1, characters: 2 });
  const tick = await measureEffort(page, () => page.getByText('2 loaves').click());
  expect({ ...tick, screensScrolled: 0 }).toEqual({ ...none, actions: 1 });
});

test('has no accessibility problems with the picker open', async ({ page }) => {
  await food(page).click();
  await expect(options(page)).toHaveCount(4);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe('on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('fits, has 44px targets and picks by touch', async ({ page }) => {
    await food(page).tap();
    await expect(options(page)).toHaveCount(4);
    const list = await page.locator('.cw-picker-list:popover-open').boundingBox();
    if (list === null) throw new Error('The list is not open');
    expect(list.x).toBeGreaterThanOrEqual(0);
    expect(list.x + list.width).toBeLessThanOrEqual(320);
    for (const option of await options(page).all())
      expect((await option.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await options(page).filter({ hasText: 'Spring' }).tap();
    await expectShopping(page, 'spring-onion||4|false|false|true|false');
    for (const target of await page.locator('.cw-chip:is(button), .cw-switch, .cw-tick-row').all())
      expect((await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
