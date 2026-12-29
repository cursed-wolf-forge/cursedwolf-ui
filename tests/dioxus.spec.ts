// The risky part: the server's HTML already holds the list, and Rust takes it over later.
import { expect, type Page, test } from '@playwright/test';
import { collectProblems } from './problems.ts';

const ready = (page: Page) => page.locator('cw-sortable[data-ready="true"]');
const up = (page: Page) => page.getByRole('button', { name: 'Move Frozen up' });

/** Holds back files matching `pattern` until the returned function is called. */
async function hold(page: Page, pattern: RegExp): Promise<() => void> {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

test('the server sends the list already filled in', async ({ request }) => {
  const html = await (await request.get('./')).text();
  const ids = [...html.matchAll(/data-item-id="(\w+)"/g)].map(([, id]) => id);
  expect(ids).toEqual(['vegetables', 'dairy', 'bakery', 'frozen', 'monday', 'tuesday', 'wednesday']);
});

// Dioxus says nothing when the two differ, so a quiet console proves nothing. This compares them.
test('the server sends the same list that Rust builds in the browser', async ({ page }) => {
  await page.goto('./');
  const sent = await (await page.request.get('./')).text();
  await expect(ready(page)).toHaveCount(2);
  const toggle = page.getByRole('button', { name: 'Hide or show lists' });
  await toggle.click();
  await expect(page.locator('cw-sortable')).toHaveCount(0);
  await toggle.click();
  await expect(ready(page)).toHaveCount(2);
  const { server, browser } = await page.evaluate((html) => {
    const describe = (node: Element): unknown => ({
      tag: node.localName,
      attributes: [...node.attributes]
        .filter(({ name }) => !['id', 'data-ready'].includes(name) && !name.startsWith('data-node'))
        .map(({ name, value }) => `${name}=${value}`)
        .toSorted(),
      text: node.children.length === 0 ? node.textContent : null,
      children: [...node.children].map(describe),
    });
    const lists = (root: ParentNode) => [...root.querySelectorAll('cw-sortable')].map(describe);
    return { server: lists(new DOMParser().parseFromString(html, 'text/html')), browser: lists(document) };
  }, sent);
  expect(server).toHaveLength(2);
  expect(server).toEqual(browser);
});

test('works when the script loads before Rust, and early presses show as not ready', async ({ page }) => {
  const problems = collectProblems(page);
  const release = await hold(page, /\.wasm/);
  await page.goto('./', { waitUntil: 'commit' });
  await page.waitForFunction(() => customElements.get('cw-sortable') !== undefined);
  const serverIds = await page.locator('cw-sortable').evaluateAll((lists) => lists.map((list) => list.id));
  await up(page).click();
  await expect(up(page)).toHaveCSS('opacity', '0.45');
  await expect(page.locator('#moves')).toHaveText('0');
  release();
  await expect(ready(page)).toHaveCount(2);
  await up(page).click();
  await expect(page.locator('#order')).toHaveText('vegetables dairy frozen bakery');
  await expect(page.locator('#moves')).toHaveText('1');
  expect(await page.locator('cw-sortable').evaluateAll((lists) => lists.map((list) => list.id))).toEqual(serverIds);
  expect(problems).toEqual([]);
});

test('works when Rust loads before the script', async ({ page }) => {
  const problems = collectProblems(page);
  const release = await hold(page, /\/cw[^/]*\.js/);
  await page.goto('./', { waitUntil: 'commit' });
  await expect(ready(page)).toHaveCount(2);
  expect(await page.evaluate(() => customElements.get('cw-sortable') === undefined)).toBe(true);
  release();
  await page.waitForFunction(() => customElements.get('cw-sortable') !== undefined);
  await up(page).click();
  await expect(page.locator('#order')).toHaveText('vegetables dairy frozen bakery');
  await expect(page.locator('#moves')).toHaveText('1');
  expect(problems).toEqual([]);
});
