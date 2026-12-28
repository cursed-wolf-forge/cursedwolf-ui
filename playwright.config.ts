import { defineConfig } from '@playwright/test';

const target = process.env.CARGO_TARGET_DIR ?? 'examples/dioxus/target';
const extension = process.platform === 'win32' ? '.exe' : '';
const dioxusServer = `${target}/dx/cursedwolf-ui-dioxus-example/release/web/server${extension}`;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  expect: { timeout: 5_000 },
  use: { channel: process.env.CW_BROWSER ?? 'msedge' },
  projects: [
    { name: 'plain', testMatch: ['apps.spec.ts', 'recipe.spec.ts', 'shopping.spec.ts'], use: { baseURL: 'http://127.0.0.1:4100/examples/plain/' } },
    { name: 'react', testMatch: ['apps.spec.ts', 'recipe.spec.ts', 'shopping.spec.ts'], use: { baseURL: 'http://127.0.0.1:4101/' } },
    { name: 'dioxus', testMatch: ['apps.spec.ts', 'recipe.spec.ts', 'shopping.spec.ts', 'dioxus.spec.ts'], use: { baseURL: 'http://127.0.0.1:4102/' } },
    { name: 'sample', testMatch: 'sample.spec.ts', use: { baseURL: 'http://127.0.0.1:4100/sample/' } },
  ],
  webServer: [
    { command: 'node tests/serve.mjs . 4100', url: 'http://127.0.0.1:4100/sample/' },
    { command: 'node tests/serve.mjs examples/react/dist 4101', url: 'http://127.0.0.1:4101/' },
    {
      command: `"${dioxusServer}"`,
      env: { IP: '127.0.0.1', PORT: '4102' },
      url: 'http://127.0.0.1:4102/',
    },
  ],
});
