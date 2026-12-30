#!/usr/bin/env node
/**
 * Named snapshots of the working tree, kept as git refs under refs/checkpoints/.
 *
 * It builds each snapshot through a throwaway index, so your files, staging area,
 * branch and stash list are left exactly as they were. Untracked files go in;
 * ignored files don't. The refs stay local unless you push them yourself.
 *
 * Usage: node checkpoint.js create <name> | diff <name> | list | clear
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const PREFIX = 'refs/checkpoints/';
const KEEP = 5;

function git(args, { cwd = process.cwd(), env = {} } = {}) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ...env }
  }).trim();
}

const tryGit = (args, options) => {
  try {
    return git(args, options);
  } catch {
    return '';
  }
};

// The tree of everything on disk right now, without touching the real index.
function snapshot(top) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'checkpoint-'));
  const env = { GIT_INDEX_FILE: path.join(tmp, 'index') };
  const real = path.resolve(top, git(['rev-parse', '--git-path', 'index'], { cwd: top }));
  try {
    // Starting from a copy of the real index saves re-hashing every file.
    if (fs.existsSync(real)) fs.copyFileSync(real, env.GIT_INDEX_FILE);
    git(['add', '-A'], { cwd: top, env });
    return git(['write-tree'], { cwd: top, env });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function refFor(name) {
  if (!name) throw new Error('give the checkpoint a name');
  const ref = PREFIX + name;
  if (!tryGit(['check-ref-format', '--normalize', ref])) throw new Error(`not a usable name: ${name}`);
  return ref;
}

const all = top => tryGit(
  ['for-each-ref', '--sort=-refname', '--sort=-creatordate', '--format=%(refname)%09%(creatordate:iso)%09%(objectname:short)%09%(contents:subject)', PREFIX],
  { cwd: top }
).split('\n').filter(Boolean).map(line => {
  const [ref, date, sha, subject] = line.split('\t');
  return { ref, name: ref.slice(PREFIX.length), date, sha, subject };
});

const commands = {
  create(top, name) {
    const ref = refFor(name);
    const head = tryGit(['rev-parse', '--verify', '-q', 'HEAD'], { cwd: top });
    const at = head ? git(['rev-parse', '--short', 'HEAD'], { cwd: top }) : 'no commit yet';
    const identity = { GIT_AUTHOR_NAME: 'checkpoint', GIT_AUTHOR_EMAIL: 'checkpoint@localhost',
      GIT_COMMITTER_NAME: 'checkpoint', GIT_COMMITTER_EMAIL: 'checkpoint@localhost' };
    const sha = git(['commit-tree', snapshot(top), ...(head ? ['-p', head] : []), '-m', `on ${at}`], { cwd: top, env: identity });
    git(['update-ref', ref, sha], { cwd: top });
    return `Checkpoint "${name}" saved (${sha.slice(0, 7)}, on ${at}).`;
  },

  diff(top, name) {
    const ref = refFor(name);
    if (!tryGit(['rev-parse', '--verify', '-q', ref], { cwd: top })) throw new Error(`no checkpoint called ${name}`);
    const stat = git(['diff-tree', '-r', '--stat', ref, snapshot(top)], { cwd: top });
    return stat ? `Changed since "${name}":\n${stat}` : `Nothing has changed since "${name}".`;
  },

  list(top) {
    const rows = all(top).map(c => `${c.name}\t${c.date}\t${c.sha}\t${c.subject}`);
    return rows.length ? rows.join('\n') : 'No checkpoints.';
  },

  clear(top) {
    const old = all(top).slice(KEEP);
    for (const c of old) git(['update-ref', '-d', c.ref], { cwd: top });
    return `Removed ${old.length}, kept the newest ${KEEP} or fewer.`;
  }
};

try {
  const [command, name] = process.argv.slice(2);
  if (!Object.hasOwn(commands, command || '')) throw new Error('usage: create <name> | diff <name> | list | clear');
  const top = tryGit(['rev-parse', '--show-toplevel']);
  if (!top) throw new Error('not inside a git repository');
  console.log(commands[command](top, name));
} catch (err) {
  console.error(`checkpoint: ${err.message}`);
  process.exitCode = 1;
}
