/**
 * The bits every hook shares: stdin, exit codes, JSON out, per-project state.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { readStdinJson, getSessionsDir, ensureDir } = require('./utils');

// A handler may return { block: 'why' } (exit 2), a JSON object for stdout,
// a plain string for stdout, or nothing. A broken hook must never wedge a session.
async function main(handler) {
  try {
    const input = await readStdinJson().catch(() => ({}));
    const out = await handler(input);
    if (out && out.block) {
      process.stderr.write(out.block + '\n');
      process.exitCode = 2;
    } else if (out) {
      process.stdout.write(typeof out === 'string' ? out : JSON.stringify(out));
    }
  } catch (err) {
    process.stderr.write(`[hook] ${err.message}\n`);
  }
}

const tellUser = message => ({ systemMessage: message });
const addContext = (event, text) => ({ hookSpecificOutput: { hookEventName: event, additionalContext: text } });

function git(cwd, ...args) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

const projectDir = input => process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

// Today's note for this project. The hash keeps two folders called "app" apart.
function projectKey(input) {
  const dir = projectDir(input);
  const hash = crypto.createHash('sha1').update(dir).digest('hex').slice(0, 8);
  return `${path.basename(dir).replace(/[^\w.-]/g, '_')}-${hash}`;
}

// Small per-session files. The id comes from outside, so strip anything path-like.
function stateFile(name, input) {
  const id = String(input.session_id || 'default').replace(/[^\w-]/g, '_').slice(0, 80);
  return path.join(ensureDir(path.join(getSessionsDir(), 'state')), `${name}-${id}`);
}

module.exports = { main, tellUser, addContext, git, projectDir, projectKey, stateFile, fs, path };
