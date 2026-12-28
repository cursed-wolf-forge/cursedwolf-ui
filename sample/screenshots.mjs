// Takes the README's pictures from the sample page.
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: process.env.CW_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 960, height: 900 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL('sample/index.html').href);
const take = (heading, file) =>
  page.locator(`section[aria-labelledby="${heading}"]`).screenshot({ path: `docs/images/${file}.png` });
const choose = (palette) => page.getByLabel('Palette', { exact: true }).selectOption(palette);

await take('buttons', 'button');
await take('palettes', 'palettes');
await choose('herb');
await take('fields', 'fields');
await page.locator('#choosing').evaluate((heading) => heading.scrollIntoView());
await page.getByRole('combobox', { name: 'Ingredient' }).fill('to');
await page.waitForTimeout(300);
await page.screenshot({ path: 'docs/images/choosing.png', clip: { x: 0, y: 0, width: 960, height: 370 } });
await page.keyboard.press('Escape');
await take('shopping-list', 'shopping-list');
await take('icons', 'icons');
await choose('paprika');
await take('alerts', 'alerts');
await choose('dusk');
await take('layout', 'layout');

await choose('oven');
await page.locator('#overlays').evaluate((heading) => heading.scrollIntoView());
await page.getByRole('button', { name: 'Dinner actions' }).click();
await page.getByRole('menuitem', { name: 'Swap for another' }).click();
await page.getByRole('button', { name: 'Undo' }).waitFor();
await page.getByRole('button', { name: 'Dinner actions' }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: 'docs/images/menu-and-toast.png' });
await page.getByRole('menuitem', { name: 'Rename' }).click();
await page.screenshot({ path: 'docs/images/dialog.png' });
await page.keyboard.press('Escape');

await choose('sunny');
const handle = page.getByRole('button', { name: 'Reorder Dairy' });
await handle.scrollIntoViewIfNeeded();
const box = await handle.boundingBox();
if (box === null) throw new Error('The list is not on screen');
await page.mouse.move(box.x + 16, box.y + 16);
await page.mouse.down();
await page.mouse.move(box.x + 16, box.y + 78, { steps: 6 });
await page.waitForTimeout(300);
await take('sortable', 'reorderable-list');
await browser.close();
