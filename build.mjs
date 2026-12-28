import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import './build-icons.mjs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/palettes', { recursive: true });

const read = (file) => readFileSync(file, 'utf8');
const componentStyles = readdirSync('src/components').flatMap((folder) =>
  readdirSync(`src/components/${folder}`)
    .filter((file) => file.endsWith('.css'))
    .map((file) => `src/components/${folder}/${file}`),
);
const css = ['src/tokens.css', 'src/palettes/neutral.css', ...componentStyles].map(read).join('\n');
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

const page = read('sample/template.html')
  .replace('/* cw.css */', () => css + read('dist/palettes.css'))
  .replace('/* cw.js */', () => read('dist/cw.js'));
writeFileSync('sample/index.html', page);
