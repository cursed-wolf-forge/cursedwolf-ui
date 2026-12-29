// Checks a pull request's title and description: node check-pr.mjs "feat: add a record bar" body.md
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { nextVersion, OTHER_TYPES, RELEASE_TYPES, releaseSize } from './next-version.mjs';

const [title = '', bodyFile = ''] = process.argv.slice(2);
const base = process.env.BASE ?? 'origin/main';
const SECTIONS = ['Summary', 'Added', 'Modified', 'Breaking changes', 'Tested'];
const OPTIONAL = ['Added', 'Modified'];
const MOST_WORDS = 200;
const MOST_SUMMARY_WORDS = 60;

const problems = [];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);

const body = readFileSync(bodyFile, 'utf8')
  .replaceAll('\r', '')
  .replace(/<!--[\s\S]*?-->/g, '');
const parts = body.split(/^## +/m);
const sections = new Map(
  parts.slice(1).map((part) => {
    const [heading = '', ...lines] = part.split('\n');
    return [heading.trim(), lines.join('\n').trim()];
  }),
);
const headings = [...sections.keys()];
const isNone = (text) => /^none\.?$/i.test(text ?? '');

function countWords(text) {
  const words = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, '')
    .match(/\S*[\p{L}\p{N}]\S*/gu);
  return words?.length ?? 0;
}

// A squash merge turns the title into the commit on main, which decides the next version.
const size = releaseSize(title);
const releasing = Object.keys(RELEASE_TYPES).join(', ');
if (!size)
  problems.push(
    `Write the title as "type: what changed", such as "feat: add a record bar". Types: ${releasing} for a change to an app, with a ! before the colon if it breaks one, or ${OTHER_TYPES.join(', ')}.`,
  );

const expected = SECTIONS.filter((name) => sections.has(name) || !OPTIONAL.includes(name));
if (parts[0].trim() !== '' || parts.length - 1 !== sections.size || headings.join() !== expected.join())
  problems.push(
    `Use these headings, once each and in this order, with nothing before them: ${SECTIONS.map((name) => `## ${name}`).join(', ')}. Only Added and Modified can be left out.`,
  );
for (const [name, text] of sections)
  if (text === '') problems.push(OPTIONAL.includes(name) ? `Fill in "${name}", or remove it.` : `Fill in "${name}".`);
for (const name of ['Summary', 'Tested'])
  if (isNone(sections.get(name))) problems.push(`"${name}" cannot be "None".`);

const words = countWords(body);
if (words > MOST_WORDS) problems.push(`The description is ${words} words. Cut it to ${MOST_WORDS}.`);
const summaryWords = countWords(sections.get('Summary') ?? '');
if (summaryWords > MOST_SUMMARY_WORDS)
  problems.push(`The summary is ${summaryWords} words. Cut it to ${MOST_SUMMARY_WORDS}.`);

const breaks = (sections.get('Breaking changes') ?? '') !== '' && !isNone(sections.get('Breaking changes'));
const saysBreaks = size === 'major';
if (breaks && !saysBreaks) problems.push('This lists breaking changes, so put ! before the colon in the title.');
if (saysBreaks && !breaks) problems.push('The title has a !, so say what an app has to change under "Breaking changes".');
if (/generated with .*claude/i.test(body)) problems.push('Remove the "Generated with Claude Code" line.');

const toItem = (path) => path.match(/^(?:src|react)\/(?:primitives|components|blocks)\/([a-z-]+)(?:\/|\.tsx$)/)?.[1];
const paths = git('diff', '--name-only', '--no-renames', `${base}...HEAD`);
const shipped = paths.filter((path) => /^(?:src|react|plain|dioxus\/src)\//.test(path));
if (size === 'none' && shipped.length > 0)
  problems.push(`This changes what apps get, such as ${shipped[0]}, so the title's type must be one of ${releasing}.`);

const changed = paths.map(toItem);
const listed = ['Added', 'Modified', 'Breaking changes'].map((name) => sections.get(name) ?? '').join('\n');
const missing = [...new Set(changed)].filter((name) => name !== undefined && !listed.includes(`\`${name}\``));
if (missing.length > 0)
  problems.push(
    `List what this changes under Added or Modified, or under Breaking changes if it is gone: ${missing.map((name) => `\`${name}\``).join(', ')}.`,
  );

if (problems.length > 0) {
  for (const problem of problems) console.error(process.env.GITHUB_ACTIONS ? `::error::${problem}` : `- ${problem}`);
  process.exit(1);
}
const version = nextVersion(base, [title]);
const outcome = version ? `Merging this releases ${version}.` : 'Merging this releases nothing.';
console.log(`The title and description are right: ${words} words.`);
console.log(process.env.GITHUB_ACTIONS ? `::notice::${outcome}` : outcome);
