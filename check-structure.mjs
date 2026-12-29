// Checks what the linters cannot see: that every item is in the right tier, named the same everywhere, and
// listed in README.md. Each message says how to fix the problem.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const TIERS = ['primitives', 'components', 'blocks'];
const problems = [];
const report = (file, message) => problems.push(`${file}\n  ${message}`);
const read = (file) => readFileSync(file, 'utf8');
const list = (folder) => (existsSync(folder) ? readdirSync(folder) : []);
const unique = (values) => [...new Set(values)];

const readme = read('README.md');
const sample = read('sample/template.html');
const tokens = read('src/tokens.css');

const items = TIERS.flatMap((tier) => {
  const heading = `### ${tier[0].toUpperCase()}${tier.slice(1)}\n`;
  const section = readme.split(heading)[1]?.split(/\n#+ /)[0];
  if (section === undefined) throw new Error(`README.md has no "${heading.trim()}" section`);
  return [...section.matchAll(/^\| `([^`]+)` \|([^|]*)\|([^|]*)\|([^|]*)\|$/gm)].map(([, name, html, wrappers, use]) => ({
    tier,
    name,
    classes: [...html.matchAll(/`[.<](cw-[a-z-]+)>?`/g)].map(([, className]) => className),
    wrappers: [...wrappers.matchAll(/`(\w+)`/g)].map(([, wrapper]) => wrapper),
    use: use.trim(),
  }));
});

/** The item whose README row lists `className`, or lists the start of it: `cw-menu` owns `cw-menu-item`. */
function toOwner(className) {
  const owns = (own) => className === own || className.startsWith(`${own}-`);
  const matches = items.flatMap((item) =>
    [...item.classes, `cw-${item.name}`].filter(owns).map((own) => ({ item, length: own.length })),
  );
  return matches.toSorted((a, b) => b.length - a.length)[0]?.item;
}

/** Says why `item` may not use something that belongs to `owner`, or null if it may. */
function whyNot(item, owner) {
  if (owner === item) return null;
  if (item.tier === 'primitives' && owner.name !== 'icon')
    return `A primitive can only use Icon, and this uses "${owner.name}". Move "${item.name}" to components.`;
  if (TIERS.indexOf(owner.tier) > TIERS.indexOf(item.tier))
    return `"${owner.name}" is in a higher tier (${owner.tier}). Move "${item.name}" up, or stop using it.`;
  if (item.tier === 'blocks' && owner.tier === 'blocks')
    return `A block cannot use another block. Move what they share into a component.`;
  return null;
}

function checkClasses(item, file, classNames) {
  for (const className of unique(classNames)) {
    const owner = toOwner(className);
    if (owner === undefined)
      report(file, `Nothing owns "${className}". Start it with "cw-${item.name}", or list it in the README row for "${item.name}".`);
    else {
      const reason = whyNot(item, owner);
      if (reason !== null) report(file, reason);
    }
  }
}

function checkStyles(item) {
  const file = `src/${item.tier}/${item.name}/${item.name}.css`;
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
  if (!/^\s*@layer cw\.components \{[\s\S]*\n\}\s*$/.test(css) || /\n\}[\s\S]*\n\}/.test(css.trimEnd()))
    report(file, 'Put everything inside one "@layer cw.components { }", so that apps can override it.');
  const withoutKeyframes = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  const selectors = [...withoutKeyframes.matchAll(/([^{};]+)\{/g)].map(([, text]) => text.trim());
  for (const selector of selectors.filter((text) => !text.startsWith('@')).flatMap(splitSelectors)) {
    const names = [...selector.matchAll(/(?<![\w-])cw-[a-z-]+/g)].map(([name]) => name);
    if (!names.some((name) => toOwner(name) === item))
      report(file, `"${selector}" can match things outside "${item.name}". Start it with one of its own classes.`);
    if (item.tier === 'blocks' && names.some((name) => toOwner(name) !== item))
      report(file, `"${selector}" restyles something else. A block only lays out its own cw-${item.name} elements.`);
    checkClasses(item, file, names);
  }
  const keyframes = `${css}${tokens}`;
  for (const [, name] of css.matchAll(/animation(?:-name)?:\s*(cw-[a-z-]+)/g))
    if (!keyframes.includes(`@keyframes ${name} `))
      report(file, `"${name}" is defined in another file. Move its @keyframes to src/tokens.css to share it.`);
}

/** Splits at the commas between selectors, but not at those inside `:is(a, b)`. */
function splitSelectors(text) {
  return text.split(/,(?![^(]*\))/).map((selector) => selector.trim());
}

function checkFolder(item) {
  const folder = `src/${item.tier}/${item.name}`;
  const files = list(folder);
  if (!files.includes(`${item.name}.css`)) return report(folder, `Add ${item.name}.css, or remove its row from README.md.`);
  for (const file of files.filter((name) => name !== `${item.name}.css`)) {
    if (item.tier !== 'components')
      report(`${folder}/${file}`, `Only a component has a script. Move "${item.name}" to components, or move the script out.`);
    else if (!/^[a-z]+(-[a-z]+)*\.ts$/.test(file)) report(`${folder}/${file}`, 'Name scripts in kebab-case, ending in .ts.');
  }
  checkStyles(item);
  if (item.use === '') report('README.md', `Say what "${item.name}" is for in the last column.`);
  for (const className of item.classes)
    if (!new RegExp(`(["\\s<])${className}(["\\s>])`).test(sample))
      report('sample/template.html', `Show "${className}" on the sample page, in every state it has.`);
}

const languages = [
  {
    folder: 'react',
    toFile: (name) => `${name}.tsx`,
    exports: /export function (\w+)/g,
    classes: /className=\{?["'`]([^"'`$]*)/g,
    isListed: (wrapper) => !wrapper.includes('_'),
    index: ['react/index.ts'],
  },
  {
    folder: 'dioxus/src',
    toFile: (name) => `${name.replaceAll('-', '_')}.rs`,
    exports: /#\[component\]\s*pub fn (\w+)/g,
    classes: /class: (?:if \w+ \{ )?"([^"]*)"/g,
    isListed: (wrapper) => wrapper.includes('_') || /^[A-Z]/.test(wrapper),
    index: TIERS.map((tier) => `dioxus/src/${tier}/mod.rs`),
  },
];

function checkWrappers({ folder, toFile, exports, classes, isListed, index }) {
  const exported = index.filter(existsSync).map(read).join('\n');
  for (const item of items)
    for (const wrapper of item.wrappers.filter(isListed))
      if (!new RegExp(`\\b${wrapper}\\b`).test(exported))
        report(index.at(0), `Export "${wrapper}", which README.md lists for "${item.name}".`);

  for (const tier of TIERS)
    for (const file of list(`${folder}/${tier}`).filter((name) => name !== 'mod.rs')) {
      const path = `${folder}/${tier}/${file}`;
      const item = items.find((each) => each.tier === tier && toFile(each.name) === file);
      if (item === undefined) {
        report(path, `Name this file after a folder in src/${tier}, and list that folder in README.md.`);
        continue;
      }
      const code = read(path);
      for (const [, name] of code.matchAll(exports))
        if (!item.wrappers.includes(name) && new RegExp(`\\b${name}\\b`).test(exported))
          report('README.md', `List "${name}" in the row for "${item.name}".`);
      checkClasses(item, path, [...code.matchAll(classes)].flatMap(([, text]) => text.split(/\s+/)).filter((name) => name.startsWith('cw-')));
      // Oxlint checks this for React. Rust reaches every wrapper through `crate`, whatever its tier.
      if (folder === 'react') continue;
      const names = [...code.matchAll(/\buse (?:crate|super)::([^;]+);/g)].flatMap(([, imported]) => imported.match(/\w+/g) ?? []);
      for (const owner of items.filter((each) => each.wrappers.some((wrapper) => names.includes(wrapper)))) {
        const reason = whyNot(item, owner);
        if (reason !== null) report(path, reason);
      }
    }
}

for (const tier of TIERS)
  for (const name of list(`src/${tier}`))
    if (!items.some((item) => item.tier === tier && item.name === name))
      report(`src/${tier}/${name}`, `Add a row for \`${name}\` under "${tier}" in README.md.`);
for (const item of items) checkFolder(item);
for (const language of languages) checkWrappers(language);

const { version } = JSON.parse(read('package.json'));
for (const file of ['dioxus/Cargo.toml', 'dioxus/Cargo.lock', 'examples/dioxus/Cargo.lock'])
  if (!read(file).includes(`name = "cursedwolf-ui"\nversion = "${version}"`))
    report(file, `Its version is not ${version}. Run node set-crate-version.mjs.`);

if (problems.length > 0) {
  console.error(`${unique(problems).join('\n')}\n\n${problems.length} structure problems. AGENTS.md explains the tiers.`);
  process.exit(1);
}
console.log(`Structure is right: ${items.length} items.`);
