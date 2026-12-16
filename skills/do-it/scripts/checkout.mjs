// The do-it checkout behind an installed skill, for a skill script that needs
// shared code outside skills/ (hooks/lib). A link install or the checkout
// itself has it above the skill; a copy install (scripts/install.sh) keeps it
// in DO_IT_HOME and records each copy's source in ~/.claude/do-it/install.json.
// A copy nobody recorded (`skills` CLI, plugin) has none: null.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const real = (p) => (fs.existsSync(p) ? fs.realpathSync(p) : path.resolve(p));

// The nearest directory at or above `start` with hooks/lib/checks.mjs in it.
export function findCheckout(start) {
  for (let dir = start; ; ) {
    if (fs.existsSync(path.join(dir, 'hooks/lib/checks.mjs'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function fromManifest(skillDir) {
  try {
    const file = path.join(os.homedir(), '.claude', 'do-it', 'install.json');
    const { copies } = JSON.parse(fs.readFileSync(file, 'utf8'));
    const copy = copies.find((c) => real(c.dst) === skillDir);
    return copy ? findCheckout(real(copy.src)) : null;
  } catch {
    return null;
  }
}

// skillDir: the installed skill's directory, e.g. ~/.claude/skills/guard-it.
export function checkoutFor(skillDir) {
  const dir = real(skillDir);
  return findCheckout(dir) ?? fromManifest(dir);
}
