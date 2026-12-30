#!/usr/bin/env node
// PreToolUse (Write): stop new, stray .md/.txt files appearing in the project.

const { main, projectDir, fs, path } = require('../lib/hook');

const NAMES = /^(README|DESCRIPTION|CLAUDE|AGENTS|CONTRIBUTING|SKILL|CHANGELOG|LICEN[CS]E|SECURITY)\.(md|txt)$|^(requirements[\w.-]*|constraints|robots|CMakeLists)\.txt$/i;
const FOLDERS = new Set(['.claude', '.github', 'docs', 'skills', 'agents', 'commands', 'rules', 'contexts', '.reports']);

main(input => {
  const file = input.tool_input?.file_path;
  if (!file || !/\.(md|txt)$/i.test(file) || fs.existsSync(file)) return null;

  // Only police the project itself. Scratch and memory folders are elsewhere.
  const rel = path.relative(projectDir(input), path.resolve(file));
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;

  const folders = rel.split(path.sep).slice(0, -1);
  if (NAMES.test(path.basename(rel)) || folders.some(f => FOLDERS.has(f))) return null;

  return { block: `[Hook] New document blocked: ${rel}. Put it in README.md or under docs/.` };
});
