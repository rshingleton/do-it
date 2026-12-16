// The compliance scanner runs from any install, or says plainly why it cannot.

import { cleanEnv, tmpDir } from './env.mjs'; // first: isolates the developer's environment
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN = path.join(ROOT, 'skills/guard-it/scripts/scan.mjs');
const KEY = ['AKIA', 'ABCDEFGHIJKLMNOP'].join('');

function gitRepo() {
  const dir = tmpDir('do-it-guard-scan-');
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' });
  git('init', '-q');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'base');
  return { dir, git };
}

function run(script, cwd, ...args) {
  return spawnSync('node', [script, ...args], { cwd, encoding: 'utf8', env: cleanEnv() });
}

// A skill tree installed on its own, the way the `skills` CLI and a plugin
// carry it: guard-it and nothing beside it.
function copiedSkill() {
  const dir = path.join(tmpDir('do-it-guard-copy-'), 'skills/guard-it');
  fs.cpSync(path.join(ROOT, 'skills/guard-it'), dir, { recursive: true });
  return dir;
}

test('the checkout scan still reports a finding from another repo', () => {
  const { dir } = gitRepo();
  fs.writeFileSync(path.join(dir, 'a.js'), `k = "${KEY}"\n`);
  const r = run(SCAN, dir);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /in a\.js:1:/);
});

test('the checkout scan loads its rules and reports a clean change as clean', () => {
  const { dir } = gitRepo();
  const r = run(SCAN, dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^clean: \d+ rules/);
});

test('a copied skill tree with no hooks/lib reports unverified and exits 2', () => {
  const { dir } = gitRepo();
  const skill = copiedSkill();
  const r = run(path.join(skill, 'scripts/scan.mjs'), dir);
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /^Unverified: cannot resolve hooks\/lib\/checks\.mjs from /);
  assert.doesNotMatch(r.stdout, /clean/, 'a scan that did not run is never clean');
});

// The curl install: skills copied into ~/.claude/skills, the checkout kept in
// DO_IT_HOME, and each copy's source recorded in ~/.claude/do-it/install.json.
test('a copy the installer recorded resolves its checkout through the manifest', () => {
  const { dir } = gitRepo();
  const home = tmpDir('do-it-home-');
  const copies = ['guard-it', 'do-it'].map((name) => {
    const dst = path.join(home, '.claude/skills', name);
    fs.cpSync(path.join(ROOT, 'skills', name), dst, { recursive: true });
    return { src: path.join(ROOT, 'skills', name), dst, kind: 'dir', hash: 'x' };
  });
  const skill = copies[0].dst;
  fs.mkdirSync(path.join(home, '.claude/do-it'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude/do-it/install.json'), JSON.stringify({ version: 1, copies }));
  const r = spawnSync('node', [path.join(skill, 'scripts/scan.mjs')], { cwd: dir, encoding: 'utf8', env: cleanEnv({}, home) });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^clean: \d+ rules/);
});

test('a root found with a module missing is unverified, never a throw', () => {
  const { dir } = gitRepo();
  const skill = copiedSkill();
  const root = path.dirname(path.dirname(skill));
  fs.mkdirSync(path.join(root, 'hooks/lib'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'hooks/lib/checks.mjs'), path.join(root, 'hooks/lib/checks.mjs'));
  fs.mkdirSync(path.join(root, 'skills/do-it/scripts'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'skills/do-it/scripts/checkout.mjs'), path.join(root, 'skills/do-it/scripts/checkout.mjs'));
  const r = run(path.join(skill, 'scripts/scan.mjs'), dir);
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /^Unverified: cannot resolve .*skills\/track-it\/scripts\/config\.mjs/);
  assert.doesNotMatch(r.stderr, /\n\s+at /, 'no stack trace');
});

test('guard-it names the absent inputs and the limits entry', () => {
  const text = fs.readFileSync(path.join(ROOT, 'skills/guard-it/SKILL.md'), 'utf8');
  assert.match(text, /`\.compliance-rules\/`/, 'the rules directory is named');
  assert.match(text, /`SECURITY_POLICY\.md`/, 'the security policy is named');
  assert.match(text, /dependency manifest/, 'dependency manifests are named');
  assert.match(text, /work\.mjs run set <slug> limits/, 'the limits entry is named');
});
