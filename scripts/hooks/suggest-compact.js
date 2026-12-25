#!/usr/bin/env node
// PreToolUse (Edit|Write): suggest /compact every so often.

const { main, tellUser, stateFile } = require('../lib/hook');
const { readFile, writeFile } = require('../lib/utils');

main(input => {
  const file = stateFile('edits', input);
  const count = (parseInt(readFile(file), 10) || 0) + 1;
  writeFile(file, String(count));

  const threshold = parseInt(process.env.COMPACT_THRESHOLD, 10) || 50;
  if (count !== threshold && !(count > threshold && (count - threshold) % 25 === 0)) return null;
  return tellUser(`${count} edits this session. If you're between phases, try /compact.`);
});
