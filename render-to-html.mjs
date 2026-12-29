// Renders the `markup` that a .tsx file exports, for pages that have no framework.
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { renderToStaticMarkup } from 'react-dom/server';

// Importing the library registers its elements, which Node does not have.
globalThis.HTMLElement ??= Object;
globalThis.customElements ??= { get: () => undefined, define: () => {} };

export async function renderToHtml(file) {
  const outfile = `node_modules/.cache/cursedwolf-ui/${file.replaceAll('/', '-')}.mjs`;
  await build({
    entryPoints: [file],
    outfile,
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    logLevel: 'warning',
    external: ['react', 'react/jsx-runtime', 'node:fs'],
  });
  const { markup } = await import(pathToFileURL(outfile).href);
  return renderToStaticMarkup(markup);
}
