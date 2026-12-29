// Installs the packed release into the React app, the way a real app would, and builds it.
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const run = (command, cwd = '.') => execSync(command, { cwd, stdio: 'inherit' });

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

rmSync('artifacts', { recursive: true, force: true });
mkdirSync('artifacts');
run('npm pack --silent --pack-destination artifacts');
run(
  `npm install --no-save --no-package-lock --no-audit --no-fund ../../artifacts/cursedwolf-ui-${version}.tgz`,
  'examples/react',
);
run('npm run build', 'examples/react');
