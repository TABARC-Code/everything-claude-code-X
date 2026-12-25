#!/usr/bin/env node
// Stop: tell the user about console.log in changed or new JS/TS files.

const { main, tellUser, git, projectDir, stateFile, fs, path } = require('../lib/hook');
const { readFile, writeFile } = require('../lib/utils');

main(input => {
  const top = git(projectDir(input), 'rev-parse', '--show-toplevel').trim();
  if (!top) return null;

  const list = (...args) => git(top, ...args, '-z').split('\0');
  const files = [...list('diff', '--name-only', 'HEAD'), ...list('ls-files', '--others', '--exclude-standard')];
  const dirty = [...new Set(files)].filter(f => {
    const full = path.join(top, f);
    return /\.(ts|tsx|js|jsx)$/.test(f) && fs.existsSync(full) && fs.readFileSync(full, 'utf8').includes('console.log');
  });

  // Say it once. Say it again only when the list changes.
  const seen = stateFile('console', input);
  const now = dirty.join('\n');
  if (now === (readFile(seen) || '')) return null;
  writeFile(seen, now);
  return dirty.length ? tellUser(`console.log still in: ${dirty.slice(0, 10).join(', ')}`) : null;
});
