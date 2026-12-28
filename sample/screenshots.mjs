// Takes the README's pictures from the sample page.
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: process.env.CW_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 960, height: 900 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL('sample/index.html').href);
await page.locator('section').nth(0).screenshot({ path: 'docs/images/button.png' });
await page.locator('section').nth(2).screenshot({ path: 'docs/images/palettes.png' });

await page.getByRole('button', { name: 'Sunny kitchen' }).click();
const handle = await page.getByRole('button', { name: 'Reorder Dairy' }).boundingBox();
if (handle === null) throw new Error('The list is not on screen');
await page.mouse.move(handle.x + 16, handle.y + 16);
await page.mouse.down();
await page.mouse.move(handle.x + 16, handle.y + 78, { steps: 6 });
await page.waitForTimeout(300);
await page.locator('section').nth(1).screenshot({ path: 'docs/images/reorderable-list.png' });
await browser.close();
