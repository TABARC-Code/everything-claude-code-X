#!/usr/bin/env node
// Stop: once a session is long enough, suggest /learn. Once.

const os = require('os');
const { main, tellUser, stateFile, fs, path } = require('../lib/hook');
const { readFile, writeFile } = require('../lib/utils');

// Tool results are also "user" entries in the transcript, so skip them.
function isPrompt(line) {
  try {
    const entry = JSON.parse(line);
    const content = entry.message?.content;
    if (entry.type !== 'user' || entry.isMeta) return false;
    return typeof content === 'string' || (Array.isArray(content) && content.some(c => c.type === 'text'));
  } catch {
    return false;
  }
}

main(input => {
  const transcript = input.transcript_path;
  if (!transcript || !fs.existsSync(transcript)) return null;

  const config = JSON.parse(
    readFile(path.join(__dirname, '..', '..', 'skills', 'continuous-learning', 'config.json')) || '{}'
  );
  const marker = stateFile('learn', input);
  if (fs.existsSync(marker)) return null;

  const prompts = fs.readFileSync(transcript, 'utf8').split('\n').filter(isPrompt).length;
  if (prompts < (config.min_session_length || 10)) return null;

  writeFile(marker, '');
  const where = (config.learned_skills_path || '~/.claude/skills/learned/').replace(/^~/, os.homedir());
  return tellUser(`${prompts} messages in this session. Run /learn to save anything reusable to ${where}`);
});
