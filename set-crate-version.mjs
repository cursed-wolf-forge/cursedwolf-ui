// Runs inside `npm version`, so the crate always has the same version as the npm package.
import { readFileSync, writeFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
for (const file of ['dioxus/Cargo.toml', 'dioxus/Cargo.lock', 'examples/dioxus/Cargo.lock']) {
  const text = readFileSync(file, 'utf8');
  const next = text.replace(/(name = "cursedwolf-ui"\nversion = ")[^"]+/, `$1${version}`);
  if (!next.includes(`name = "cursedwolf-ui"\nversion = "${version}"`)) throw new Error(`No version in ${file}`);
  writeFileSync(file, next);
}
