// Checks what the linters cannot see: that every item is in the right tier, named the same everywhere,
// explained where it is written, and shown on the sample page. Each message says how to fix the problem.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const TIERS = ['primitives', 'components', 'blocks'];
const problems = [];
const report = (file, message) => problems.push(`${file}\n  ${message}`);
const read = (file) => readFileSync(file, 'utf8');
const list = (folder) => (existsSync(folder) ? readdirSync(folder) : []);
const unique = (values) => [...new Set(values)];

// The built page, without the CSS and scripts inside it. `npm run lint` builds it first.
const sample = read('sample/index.html').replace(/<(style|script)>[\s\S]*?<\/\1>/g, '');
const samplePage = read('sample/page.tsx');
const tokens = read('src/tokens.css');

const items = TIERS.flatMap((tier) => list(`src/${tier}`).map((name) => ({ tier, name, classes: toOwnClasses(tier, name) })));

/** The classes and elements that an item's selectors start with. They are its own, and no other item's. */
function toOwnClasses(tier, name) {
  const firsts = toSelectors(readStyles(tier, name)).map((selector) => selector.match(/^\.?(cw-[a-z-]+)/)?.[1]);
  return unique(firsts.filter((first) => first !== undefined));
}

function readStyles(tier, name) {
  const file = `src/${tier}/${name}/${name}.css`;
  return existsSync(file) ? read(file).replace(/\/\*[\s\S]*?\*\//g, '') : '';
}

function toSelectors(css) {
  const withoutKeyframes = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  const selectors = [...withoutKeyframes.matchAll(/([^{};]+)\{/g)].map(([, text]) => text.trim());
  return selectors.filter((text) => !text.startsWith('@')).flatMap(splitSelectors);
}

/** The item that owns `className`, or the start of it: `cw-menu` owns `cw-menu-item`. */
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
      report(file, `Nothing owns "${className}". Start it with "cw-${item.name}".`);
    else {
      const reason = whyNot(item, owner);
      if (reason !== null) report(file, reason);
    }
  }
}

function checkStyles(item) {
  const file = `src/${item.tier}/${item.name}/${item.name}.css`;
  const css = readStyles(item.tier, item.name);
  if (!/^\s*@layer cw\.components \{[\s\S]*\n\}\s*$/.test(css) || /\n\}[\s\S]*\n\}/.test(css.trimEnd()))
    report(file, 'Put everything inside one "@layer cw.components { }", so that apps can override it.');
  for (const selector of toSelectors(css)) {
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
  if (!files.includes(`${item.name}.css`)) return report(folder, `Add ${item.name}.css, which every item has.`);
  for (const file of files.filter((name) => name !== `${item.name}.css`)) {
    if (item.tier !== 'components')
      report(`${folder}/${file}`, `Only a component has a script. Move "${item.name}" to components, or move the script out.`);
    else if (!/^[a-z]+(-[a-z]+)*\.ts$/.test(file)) report(`${folder}/${file}`, 'Name scripts in kebab-case, ending in .ts.');
  }
  checkStyles(item);
  const isExplained = list(`react/${item.tier}`).includes(`${item.name}.tsx`) || read(`${folder}/${item.name}.css`).startsWith('/*');
  if (!isExplained) report(`${folder}/${item.name}.css`, 'Start with a comment that says what it is for.');
  const scripts = files.filter((name) => name.endsWith('.ts')).map((name) => read(`${folder}/${name}`)).join('');
  for (const className of item.classes) {
    const others = items.filter((other) => other !== item && other.classes.includes(className));
    for (const other of others) report(`${folder}/${item.name}.css`, `"${other.name}" also starts selectors with "${className}". Only its owner can.`);
    if (!scripts.includes(`'${className}'`) && !new RegExp(`(["\\s<])${className}(["\\s>])`).test(sample))
      report('sample/page.tsx', `Show "${className}" on the sample page, in every state it has.`);
  }
}

function checkComponents() {
  const exported = read('react/index.ts');
  for (const tier of TIERS)
    for (const file of list(`react/${tier}`)) {
      const path = `react/${tier}/${file}`;
      const item = items.find((each) => each.tier === tier && `${each.name}.tsx` === file);
      if (item === undefined) {
        report(path, `Name this file after a folder in src/${tier}.`);
        continue;
      }
      const code = read(path);
      const components = [...code.matchAll(/(\*\/\n)?export function ([A-Z]\w*)/g)].filter(([, , name]) => new RegExp(`\\b${name}\\b`).test(exported));
      if (components.length === 0) report('react/index.ts', `Export the component in ${path}.`);
      for (const [, comment, name] of components) {
        if (comment === undefined) report(path, `Say what ${name} is for in a comment just above it.`);
        if (!new RegExp(`<${name}\\b`).test(samplePage)) report('sample/page.tsx', `Show ${name} on the sample page, in every state it has.`);
      }
      const classes = [...code.matchAll(/className=\{?["'`]([^"'`$]*)/g)].flatMap(([, text]) => text.split(/\s+/));
      checkClasses(item, path, classes.filter((name) => name.startsWith('cw-')));
    }
}

for (const item of items) checkFolder(item);
for (const file of list('src/palettes')) {
  const css = read(`src/palettes/${file}`);
  if (!/^\/\* [^.]+\./.test(css)) report(`src/palettes/${file}`, 'Start with its name, such as "/* Sunny kitchen. */". The sample page shows it.');
  if (!css.includes(`[data-palette='${file.replace('.css', '')}']`)) report(`src/palettes/${file}`, 'Name the file after its data-palette.');
}
checkComponents();

const { version } = JSON.parse(read('package.json'));
for (const file of ['dioxus/Cargo.toml', 'dioxus/Cargo.lock', 'examples/dioxus/Cargo.lock'])
  if (!read(file).includes(`name = "cursedwolf-ui"\nversion = "${version}"`))
    report(file, `Its version is not ${version}. Run node set-crate-version.mjs.`);

if (problems.length > 0) {
  console.error(`${unique(problems).join('\n')}\n\n${problems.length} structure problems. AGENTS.md explains the tiers.`);
  process.exit(1);
}
console.log(`Structure is right: ${items.length} items.`);
