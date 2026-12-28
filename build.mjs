import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/palettes', { recursive: true });

const styles = [
  'src/tokens.css',
  'src/palettes/neutral.css',
  'src/components/button/button.css',
  'src/components/sortable/sortable.css',
];
const css = styles.map((file) => readFileSync(file, 'utf8')).join('\n');
writeFileSync('dist/cw.css', css);
for (const file of readdirSync('src/palettes'))
  copyFileSync(`src/palettes/${file}`, `dist/palettes/${file}`);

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
    entryPoints: ['react/index.tsx'],
    format: 'esm',
    jsx: 'automatic',
    outfile: 'dist/react.js',
    external: ['react', 'react/jsx-runtime', 'cursedwolf-ui'],
  }),
]);
execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
  stdio: 'inherit',
});

for (const [from, to] of [
  ['dist/cw.css', 'cw.css'],
  ['dist/cw.js', 'cw.js'],
  ['dist/palettes/sunny.css', 'sunny.css'],
])
  copyFileSync(from, `dioxus/assets/${to}`);

const page = readFileSync('sample/template.html', 'utf8')
  .replace('/* cw.css */', () => css + readFileSync('dist/palettes/sunny.css', 'utf8'))
  .replace('/* cw.js */', () => readFileSync('dist/cw.js', 'utf8'));
writeFileSync('sample/index.html', page);
