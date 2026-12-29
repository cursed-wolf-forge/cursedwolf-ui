// Prints the version to release, or nothing if no change since the last release reaches an app.
import { execFileSync } from 'node:child_process';

export const RELEASE_TYPES = { feat: 'minor', fix: 'patch', perf: 'patch' };
export const OTHER_TYPES = ['docs', 'refactor', 'test', 'build', 'ci', 'chore'];
const SIZES = ['none', 'patch', 'minor', 'major'];

const titlePattern = new RegExp(
  `^(?:(?<type>${Object.keys(RELEASE_TYPES).join('|')})(?:\\([a-z-]+\\))?(?<breaks>!)?|(?:${OTHER_TYPES.join('|')})(?:\\([a-z-]+\\))?): .+`,
);

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);

/** How big a release this title asks for, or undefined if it is not a valid title. */
export function releaseSize(title) {
  const groups = title.match(titlePattern)?.groups;
  if (!groups) return undefined;
  if (groups.breaks) return 'major';
  return groups.type ? RELEASE_TYPES[groups.type] : 'none';
}

/** The version after everything merged up to `commit`, plus any `titles` still to be merged. */
export function nextVersion(commit, titles = []) {
  const tag = git('tag', '--list', 'v*', '--sort=-version:refname')[0];
  if (!tag) throw new Error('No release tags here. Run git fetch --tags.');

  // A release is tagged one commit off main, where its built files are added. Its parent is on main.
  const merged = git('log', '--first-parent', '--format=%s', `${tag}^..${commit}`);
  const sizes = [...merged, ...titles].map((title) => {
    const size = releaseSize(title);
    if (!size) throw new Error(`Cannot tell what kind of change this is: "${title}"`);
    return SIZES.indexOf(size);
  });

  const [major, minor, patch] = tag.slice(1).split('.').map(Number);
  switch (SIZES[Math.max(0, ...sizes)]) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
    default:
      return undefined;
  }
}

if (import.meta.main) console.log(nextVersion('HEAD') ?? '');
