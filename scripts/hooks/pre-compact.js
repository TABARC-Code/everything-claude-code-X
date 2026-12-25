#!/usr/bin/env node
// PreCompact: record that it happened. Silent, because stdout would be read
// as instructions for the summary.

const { main, projectKey, path } = require('../lib/hook');
const { getSessionsDir, getDateString, getTimeString, getDateTimeString, appendFile } = require('../lib/utils');

main(input => {
  appendFile(path.join(getSessionsDir(), 'compaction-log.txt'), `[${getDateTimeString()}] Context compaction triggered\n`);
  const note = path.join(getSessionsDir(), `${getDateString()}-${projectKey(input)}-session.tmp`);
  appendFile(note, `Compacted at ${getTimeString()}\n`);
});
