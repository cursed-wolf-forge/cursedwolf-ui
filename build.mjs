import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { iconStyles } from './build-icons.mjs';
import { rust } from './build-dioxus.mjs';
import { renderToHtml } from './render-to-html.mjs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/palettes', { recursive: true });

const read = (file) => readFileSync(file, 'utf8');
// Lowest tier first, so that a higher one wins a tie.
const tierStyles = ['primitives', 'components', 'blocks']
  .filter((tier) => existsSync(`src/${tier}`))
  .flatMap((tier) => readdirSync(`src/${tier}`).map((name) => read(`src/${tier}/${name}/${name}.css`)));
writeFileSync('dioxus/src/components.rs', rust);

// The rows that renderSortable makes for a page without a framework.
const sortable = await renderToHtml('react/sortable-markup.tsx');
writeFileSync(
  'src/components/sortable-list/markup.ts',
  `// Generated from react/ by build.mjs.\nexport const MARKUP =\n  ${JSON.stringify(sortable)};\n`,
);

const css = [read('src/tokens.css'), read('src/palettes/neutral.css'), iconStyles, ...tierStyles].join('\n');
writeFileSync('dist/cw.css', css);
const palettes = readdirSync('src/palettes');
for (const file of palettes) copyFileSync(`src/palettes/${file}`, `dist/palettes/${file}`);
writeFileSync('dist/palettes.css', palettes.map((file) => read(`src/palettes/${file}`)).join('\n'));

const shared = { bundle: true, target: 'es2022', logLevel: 'warning' };
await Promise.all([
  build({ ...shared, entryPoints: ['src/index.ts'], format: 'esm', outfile: 'dist/index.js' }),
  // A classic script, so a page opened straight from disk can load it.
  build({
    ...shared,
    entryPoints: ['src/index.ts'],
    format: 'iife',
    globalName: 'CursedWolf',
    outfile: 'dist/cw.js',
  }),
  build({
    ...shared,
    entryPoints: ['react/index.ts'],
    format: 'esm',
    jsx: 'automatic',
    outfile: 'dist/react.js',
    external: ['react', 'react/jsx-runtime', 'cursedwolf-ui'],
  }),
]);
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
  stdio: 'inherit',
});

mkdirSync('dioxus/assets', { recursive: true });
for (const file of ['cw.css', 'cw.js', 'palettes.css']) copyFileSync(`dist/${file}`, `dioxus/assets/${file}`);

const pageMarkup = await renderToHtml('sample/page.tsx');
const page = read('sample/template.html')
  .replace('/* cw.css */', () => css + read('dist/palettes.css'))
  .replace('<!-- page.tsx -->', () => pageMarkup)
  .replace('/* cw.js */', () => read('dist/cw.js'));
writeFileSync('sample/index.html', page);
