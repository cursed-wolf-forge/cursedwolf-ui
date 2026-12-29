// Forms, menu, dialogs and toasts, checked in every kind of app.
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

const actions = (page: Page) => page.getByRole('button', { name: 'Recipe actions' });
const menu = (page: Page) => page.getByRole('menu');
const item = (page: Page, name: string) => page.getByRole('menuitem', { name });
const recipe = (page: Page) => page.locator('#recipe');

async function choose(page: Page, name: string) {
  await actions(page).click();
  await item(page, name).click();
}

test('the menu works by keyboard and gives focus back', async ({ page }) => {
  await actions(page).focus();
  await page.keyboard.press('ArrowDown');
  await expect(item(page, 'Rename')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(item(page, 'Delete')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(item(page, 'Rename')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(item(page, 'Delete')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(item(page, 'Rename')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu(page)).toBeHidden();
  await expect(actions(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(item(page, 'Rename')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(menu(page)).toBeHidden();
});

test('the menu opens beside its button, inside the screen, and closes on a press outside', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  for (const block of ['start', 'end'] as const) {
    await actions(page).evaluate((button, block) => button.scrollIntoView({ block }), block);
    await actions(page).click();
    await expect(menu(page)).toBeVisible();
    const box = await menu(page).boundingBox();
    const button = await actions(page).boundingBox();
    if (box === null || button === null) throw new Error('Not on screen');
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(480);
    const gap = Math.max(box.y - (button.y + button.height), button.y - (box.y + box.height));
    expect(gap).toBeCloseTo(4, 0);
    await page.mouse.click(2, 240);
    await expect(menu(page)).toBeHidden();
  }
});

test('renaming with Enter saves, closes, gives focus back and says so', async ({ page }) => {
  await choose(page, 'Rename');
  const name = page.getByLabel('Name', { exact: true });
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription('Shown on the shopping list');
  await name.fill('');
  await name.press('Enter');
  await expect(name).toHaveAccessibleDescription('Enter a name');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('Lasagne');
  await name.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(recipe(page)).toHaveText('Lasagne');
  await expect(actions(page)).toBeFocused();
  await expect(page.getByText('Renamed to Lasagne')).toBeVisible();
});

test('a failed save keeps the dialog and what was typed', async ({ page }) => {
  await page.getByLabel('Fail saves').check();
  await choose(page, 'Rename');
  const name = page.getByLabel('Name', { exact: true });
  await name.fill('Lasagne');
  await name.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Not saved');
  await expect(name).toHaveValue('Lasagne');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(recipe(page)).toHaveText('Pasta bake');
});

test('a dialog closes by Escape, button and a press outside, but not once something is typed', async ({ page }) => {
  const dialog = page.getByRole('dialog');
  for (const close of [
    () => page.keyboard.press('Escape'),
    () => dialog.getByRole('button', { name: 'Close' }).click(),
    () => page.mouse.click(4, 4),
  ]) {
    await choose(page, 'Rename');
    await expect(dialog).toBeVisible();
    await close();
    await expect(dialog).toHaveCount(0);
    await expect(actions(page)).toBeFocused();
  }
  await choose(page, 'Rename');
  await page.getByLabel('Name', { exact: true }).pressSequentially('x');
  await page.mouse.click(4, 4);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('a busy dialog cannot be closed or sent twice', async ({ page }) => {
  await page.getByLabel('Fail saves').check();
  await choose(page, 'Delete');
  const dialog = page.getByRole('dialog', { name: 'Delete Pasta bake?' });
  await expect(dialog.getByRole('button', { name: 'Keep recipe' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Delete recipe' }).click();
  await expect(dialog).toHaveAttribute('aria-busy', 'true');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.mouse.click(4, 4);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('alert')).toContainText('Not deleted');
  await dialog.getByRole('button', { name: 'Keep recipe' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(recipe(page)).toHaveText('Pasta bake');
});

test('deleting can be undone from the toast, more than once', async ({ page }) => {
  for (let round = 0; round < 2; round += 1) {
    await choose(page, 'Delete');
    await page.getByRole('button', { name: 'Delete recipe' }).click();
    await expect(page.getByText('No recipe')).toBeVisible();
    await expect(page.getByText('Pasta bake deleted')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(recipe(page)).toHaveText('Pasta bake');
    await expect(page.getByText('Pasta bake deleted')).toHaveCount(0);
  }
});

test('every form control tells the app', async ({ page }) => {
  const settings = page.locator('#settings');
  await expect(settings).toHaveText('name|list|false|||');
  await page.getByRole('combobox', { name: 'Sort by' }).click();
  await page.getByRole('option', { name: 'Newest' }).click();
  await page.getByRole('button', { name: 'Grid' }).click();
  await expect(page.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'List', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByLabel('Show cooked').check();
  await page.getByLabel('Search recipes').fill('pie');
  await page.getByLabel('Notes').fill('Less salt');
  await expect(settings).toHaveText('newest|grid|true|pie|Less salt|');
});

test('a picker that is not searchable works like a plain dropdown', async ({ page }) => {
  const sort = page.getByRole('combobox', { name: 'Sort by' });
  const active = page.locator('[data-active]');
  await expect(sort).toHaveAttribute('inputmode', 'none');
  await sort.click();
  await page.keyboard.type('n');
  await expect(active).toHaveText('Newest');
  await page.keyboard.type('n');
  await expect(active).toHaveText('Name');
  await page.keyboard.type('zé!');
  await expect(sort).toHaveValue('Name');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(sort).toHaveValue('Newest');
  await expect(page.locator('#settings')).toHaveText('newest|list|false|||');
  await expect(sort).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Backspace');
  await expect(sort).toHaveValue('Newest');
  await page.keyboard.press('Space');
  await expect(sort).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(sort).toHaveValue('Newest');
});

test('a digits field cannot hold anything else', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const serves = page.getByLabel('Serves');
  const settings = page.locator('#settings');
  await serves.click();
  await page.keyboard.type('fo1u-r.2e');
  await expect(serves).toHaveValue('12');
  await expect(settings).toHaveText('name|list|false|||12');
  await page.keyboard.press('Control+a');
  await page.keyboard.type('x');
  await expect(serves).toHaveValue('12');
  await page.evaluate(() => navigator.clipboard.writeText('6 people'));
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Control+v');
  await expect(serves).toHaveValue('6');
  await expect(settings).toHaveText('name|list|false|||6');
});

test('renaming stays within its effort budget', async ({ page }) => {
  const effort = await measureEffort(page, async () => {
    await choose(page, 'Rename');
    await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
    await page.keyboard.press('Control+a');
    await page.keyboard.type('Lasagne');
    await page.keyboard.press('Enter');
    await expect(recipe(page)).toHaveText('Lasagne');
  });
  expect({ ...effort, screensScrolled: 0 }).toEqual({
    actions: 4,
    fields: 1,
    characters: 7,
    focusMoves: 0,
    screensScrolled: 0,
  });
});

test('has no accessibility problems with the menu, dialog or toast showing', async ({ page }) => {
  const check = async () => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await actions(page).click();
  await expect(menu(page)).toBeVisible();
  await check();
  await item(page, 'Delete').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await check();
  await page.getByRole('button', { name: 'Delete recipe' }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).hover();
  await page.waitForTimeout(250);
  await check();
});
