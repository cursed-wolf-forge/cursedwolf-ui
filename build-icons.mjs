// Turns icons.json (our name: Lucide's name) into the CSS, TypeScript and Rust versions.
import { readFileSync, writeFileSync } from 'node:fs';

const icons = Object.entries(JSON.parse(readFileSync('icons.json', 'utf8')));
const generated = 'Generated from icons.json by build-icons.mjs.';

const licence = readFileSync('node_modules/lucide-static/LICENSE', 'utf8');

const rules = icons.map(([name, lucideName]) => {
  const svg = readFileSync(`node_modules/lucide-static/icons/${lucideName}.svg`, 'utf8');
  const shapes = svg
    .slice(svg.indexOf('stroke-linejoin'))
    .replace(/^[^>]*>|<\/svg>/g, '')
    .replace(/\s*\n\s*/g, '')
    .replace(/ \/>/g, '/>');
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;
  const address = image
    .replace(/"/g, "'")
    .replace(/[<>#%]/g, (character) => encodeURIComponent(character));
  return `  .cw-icon[data-icon='${name}'] {\n    --cw-icon: url("data:image/svg+xml,${address}");\n  }\n`;
});
writeFileSync(
  'src/components/icon/icon.css',
  `/* ${generated} */
/* Icons from Lucide (https://lucide.dev), which asks for this notice in every copy.

${licence} */
@layer cw.components {
  .cw-icon {
    display: inline-block;
    flex: none;
    width: 16px;
    height: 16px;
    background: currentcolor;
    mask: var(--cw-icon) center / contain no-repeat;
  }

  @media (forced-colors: active) {
    .cw-icon {
      forced-color-adjust: none;
    }
  }

${rules.join('\n')}}
`,
);

writeFileSync(
  'react/icon-name.ts',
  `// ${generated}\nexport type IconName =\n${icons.map(([name]) => `  | '${name}'`).join('\n')};\n`,
);

const toRustName = (name) =>
  name.replace(/(^|-)(\w)/g, (_, _dash, letter) => letter.toUpperCase());
writeFileSync(
  'dioxus/src/icon_name.rs',
  `// ${generated}
#[derive(Clone, Copy, PartialEq, Debug)]
pub enum IconName {
${icons.map(([name]) => `    ${toRustName(name)},`).join('\n')}
}

impl IconName {
    pub(crate) fn name(self) -> &'static str {
        match self {
${icons.map(([name]) => `            IconName::${toRustName(name)} => "${name}",`).join('\n')}
        }
    }
}
`,
);
