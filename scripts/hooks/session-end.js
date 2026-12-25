#!/usr/bin/env node
/**
 * Stop: save a short note of where this project stands.
 *
 * Runs after each response, not on SessionEnd, which only gets 1.5 seconds.
 * It records branch and changed files. No prompts or transcript text, so
 * nothing you typed gets replayed into a later session.
 */

const { main, git, projectDir, projectKey, fs, path } = require('../lib/hook');
const { getSessionsDir, getDateString, getTimeString, readFile, writeFile } = require('../lib/utils');

main(input => {
  const dir = projectDir(input);
  const file = path.join(getSessionsDir(), `${getDateString()}-${projectKey(input)}-session.tmp`);
  const compactions = (readFile(file) || '').split('\n').filter(l => l.startsWith('Compacted at'));

  // Nothing worth remembering about a folder that isn't a repository.
  if (!git(dir, 'rev-parse', '--git-dir') && !compactions.length) return;

  const branch = git(dir, 'rev-parse', '--abbrev-ref', 'HEAD').trim() || 'not a git repository';
  const changed = git(dir, 'status', '--porcelain').split('\n').filter(Boolean);

  writeFile(file, [
    `# ${getDateString()} ${getTimeString()}`,
    `Project: ${dir}`,
    `Branch: ${branch}`,
    `Uncommitted files (${changed.length}):`,
    ...changed.slice(0, 30),
    ...compactions,
    ''
  ].join('\n'));
});
