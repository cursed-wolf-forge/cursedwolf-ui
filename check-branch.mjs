// Checks a branch's name: node check-branch.mjs feat/record-bar
import { OTHER_TYPES, RELEASE_TYPES } from './next-version.mjs';

const [name = ''] = process.argv.slice(2);
const types = [...Object.keys(RELEASE_TYPES), ...OTHER_TYPES];

// GitHub's Revert button names its own branch, such as revert-12-feat/record-bar.
if (!new RegExp(`^(?:(?:${types.join('|')})/[a-z0-9]+(?:-[a-z0-9]+)*|revert-\\d+-.+)$`).test(name)) {
  const problem = `Name the branch "type/what-changes", such as "feat/record-bar", and not "${name}". Types: ${types.join(', ')}. To rename it: git branch -m feat/record-bar`;
  console.error(process.env.GITHUB_ACTIONS ? `::error::${problem}` : problem);
  process.exit(1);
}
