import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, test } from 'node:test';

const script = resolve('next-version.mjs');
const folders = [];
after(() => folders.forEach((folder) => rmSync(folder, { recursive: true, force: true })));

/** A repository released as `version`, tagged off main as the release job does, with `titles` merged since. */
function versionAfter(version, ...titles) {
  const cwd = mkdtempSync(join(tmpdir(), 'cw-version-'));
  folders.push(cwd);
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], { cwd, stdio: 'pipe' });
  const commit = (title) => git('commit', '--allow-empty', '--no-verify', '-m', title);
  git('init', '--initial-branch=main');
  commit('an old title that is not checked');
  git('tag', 'v0.0.9');
  git('switch', '--detach');
  commit('build: add the built files');
  git('tag', `v${version}`);
  git('switch', 'main');
  titles.forEach(commit);
  return execFileSync(process.execPath, [script], { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
}

test('the title decides the number', () => {
  assert.equal(versionAfter('1.2.3', 'fix: close the menu (#4)'), '1.2.4');
  assert.equal(versionAfter('1.2.3', 'perf(picker): search faster'), '1.2.4');
  assert.equal(versionAfter('1.2.3', 'feat: add a record bar'), '1.3.0');
  assert.equal(versionAfter('1.2.3', 'fix!: rename the chip classes'), '2.0.0');
});

test('the biggest change since the last release wins', () => {
  assert.equal(versionAfter('0.10.0', 'feat!: drop a prop', 'feat: add one', 'docs: explain it'), '1.0.0');
  assert.equal(versionAfter('0.10.0', 'fix: one', 'feat: two', 'fix: three'), '0.11.0');
});

test('nothing is released when no app is affected', () => {
  assert.equal(versionAfter('1.2.3', 'docs: explain it', 'ci: run faster'), '');
  assert.equal(versionAfter('1.2.3'), '');
});

test('a title it cannot read stops the release', () => {
  assert.throws(() => versionAfter('1.2.3', 'Update stuff'), /Cannot tell what kind of change/);
  assert.throws(() => versionAfter('1.2.3', 'docs!: explain it'), /Cannot tell what kind of change/);
});
