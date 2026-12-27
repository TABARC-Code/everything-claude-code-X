/**
 * Tests for hook scripts and hooks.json.
 *
 * Each script is run the way it gets run: JSON on stdin, then we read the
 * exit code and streams. HOME is a throwaway folder, so nothing touches your
 * real ~/.claude.
 *
 * Run with: node tests/hooks/hooks.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');

const root = path.join(__dirname, '..', '..');
const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'hooks-test-')));
let n = 0;

function dir(name = 'p') {
  const d = path.join(tmp, `${name}-${++n}`);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

function put(file, content = '') {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  return file;
}

function run(script, input, { home = dir('home'), env = {} } = {}) {
  const base = { ...process.env };
  delete base.TMUX;
  delete base.CLAUDE_PROJECT_DIR;
  delete base.CLAUDE_PACKAGE_MANAGER;
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'hooks', script)], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    env: { ...base, HOME: home, USERPROFILE: home, ...env },
    encoding: 'utf8',
    timeout: 30000
  });
  assert.ok(!/Cannot find module/.test(r.stderr), `${script} is missing`);
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

const json = r => (r.stdout.trim() ? JSON.parse(r.stdout) : {});
const context = r => json(r).hookSpecificOutput?.additionalContext || '';
const bash = (command, extra = {}) => ({ tool_name: 'Bash', tool_input: { command, ...extra } });

function gitRepo() {
  const d = dir('repo');
  const git = (...a) => execFileSync('git', a, { cwd: d, stdio: 'pipe' });
  git('init', '-q');
  git('config', 'user.name', 'test');
  git('config', 'user.email', 'test@localhost');
  put(path.join(d, 'sub', 'a.js'), 'const a = 1;\n');
  git('add', '-A');
  git('commit', '-qm', 'base');
  return d;
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

// --- hooks.json ---
const hooks = () => JSON.parse(fs.readFileSync(path.join(root, 'hooks', 'hooks.json'), 'utf8')).hooks;

test('hooks.json: matchers are tool names, not expressions', () => {
  for (const [event, entries] of Object.entries(hooks())) {
    for (const e of entries) {
      assert.ok(/^(\*|[A-Za-z]+(\|[A-Za-z]+)*)$/.test(e.matcher), `${event}: bad matcher ${e.matcher}`);
    }
  }
});

test('hooks.json: every command is a plugin script that exists', () => {
  for (const entries of Object.values(hooks())) {
    for (const h of entries.flatMap(e => e.hooks)) {
      const m = h.command.match(/^node "\$\{CLAUDE_PLUGIN_ROOT\}\/(scripts\/hooks\/[\w-]+\.js)"$/);
      assert.ok(m, `inline or odd command: ${h.command.slice(0, 60)}`);
      assert.ok(fs.existsSync(path.join(root, m[1])), `missing ${m[1]}`);
    }
  }
});

test('hooks.json: nothing relies on SessionEnd and its 1.5s limit', () => {
  assert.strictEqual(hooks().SessionEnd, undefined);
});

// --- pre-bash.js ---
test('dev server outside tmux is blocked with exit 2', () => {
  for (const c of ['npm run dev', 'cd web && pnpm dev', 'PORT=1 bun run dev', 'npm run dev:web']) {
    const r = run('pre-bash.js', bash(c));
    assert.strictEqual(r.code, 2, c);
    assert.ok(r.stderr.includes('tmux'), c);
  }
});

test('dev server is allowed in tmux, in the background, or only mentioned', () => {
  const ok = c => assert.strictEqual(run('pre-bash.js', c).code, 0, JSON.stringify(c));
  ok(bash('tmux new-session -d -s dev "npm run dev"'));
  ok(bash('npm run dev', { run_in_background: true }));
  ok(bash('grep -r "npm run dev" .'));
  ok(bash('echo npm run dev'));
  assert.strictEqual(run('pre-bash.js', bash('npm run dev'), { env: { TMUX: '1' } }).code, 0);
});

test('long command and git push reminders reach the user', () => {
  assert.ok(json(run('pre-bash.js', bash('npm test'))).systemMessage.includes('tmux'));
  assert.ok(json(run('pre-bash.js', bash('git push origin main'))).systemMessage.includes('push'));
  assert.strictEqual(run('pre-bash.js', bash('ls')).stdout, '');
});

// --- pre-write.js ---
const write = (cwd, rel) => ({ tool_name: 'Write', cwd, tool_input: { file_path: path.resolve(cwd, rel) } });

test('a stray new .md or .txt is blocked with exit 2', () => {
  const d = dir();
  for (const f of ['NOTES.md', 'sub/summary.txt']) {
    assert.strictEqual(run('pre-write.js', write(d, f)).code, 2, f);
  }
});

test('expected documents, existing files and outside paths are allowed', () => {
  const d = dir();
  put(path.join(d, 'old.md'));
  const allowed = ['README.md', 'DESCRIPTION.md', 'SKILL.md', 'CHANGELOG.md', 'docs/a.md',
    '.claude/plans/x.md', 'skills/learned/x.md', 'commands/x.md', 'agents/x.md',
    'requirements-dev.txt', 'CMakeLists.txt', 'old.md', '../outside.md', 'a.js'];
  for (const f of allowed) assert.strictEqual(run('pre-write.js', write(d, f)).code, 0, f);
});

// --- suggest-compact.js ---
test('compact suggestion fires at the threshold, per session', () => {
  const home = dir('home');
  const go = id => run('suggest-compact.js', { session_id: id }, { home, env: { COMPACT_THRESHOLD: '3' } });
  assert.strictEqual(go('a').stdout, '');
  assert.strictEqual(go('a').stdout, '');
  assert.strictEqual(go('b').stdout, '');
  assert.ok(json(go('a')).systemMessage.includes('/compact'));
});

test('a hostile session id cannot escape the state folder', () => {
  const home = dir('home');
  run('suggest-compact.js', { session_id: '../../../escaped' }, { home });
  assert.ok(!fs.existsSync(path.join(home, 'escaped')));
  assert.strictEqual(fs.readdirSync(path.join(home, '.claude', 'sessions', 'state')).length, 1);
});

// --- post-bash.js ---
test('PR URL is passed back', () => {
  const r = run('post-bash.js', {
    ...bash('gh pr create --fill'),
    tool_response: { stdout: 'https://github.com/o/r/pull/7\n', stderr: '' }
  });
  assert.ok(context(r).includes('gh pr view 7 --repo o/r'));
});

// --- post-edit.js ---
const edit = file => ({ tool_name: 'Edit', tool_input: { file_path: file } });

function fakeTool(project, name, body) {
  const base = path.join(project, 'node_modules', name);
  const bin = name === 'typescript' ? 'tsc' : name;
  put(path.join(base, 'package.json'), JSON.stringify({ name, bin: { [bin]: 'cli.js' } }));
  put(path.join(base, 'cli.js'), body);
}

test('formatter gets the real file name, and no shell touches it', () => {
  const d = dir();
  const file = put(path.join(d, 'a$(touch PWNED) b.js'));
  fakeTool(d, 'prettier', `require('fs').writeFileSync(${JSON.stringify(path.join(d, 'args.json'))}, JSON.stringify(process.argv.slice(2)))`);
  assert.strictEqual(run('post-edit.js', edit(file)).code, 0);
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(d, 'args.json'))), ['--write', file]);
  assert.ok(!fs.existsSync(path.join(d, 'PWNED')) && !fs.existsSync('PWNED'));
});

test('type errors for the edited file are passed back', () => {
  const d = dir();
  put(path.join(d, 'tsconfig.json'), '{}');
  const file = put(path.join(d, 'src', 'a.ts'));
  fakeTool(d, 'typescript', `console.log('src/a.ts(1,1): error TS1: broken');console.log('src/other.ts(1,1): error TS2: no');process.exit(2)`);
  const out = context(run('post-edit.js', edit(file)));
  assert.ok(out.includes('TS1') && !out.includes('TS2'), out);
});

test('console.log is passed back, and nothing is downloaded without local tools', () => {
  const d = dir();
  const file = put(path.join(d, 'a.ts'), 'const x = 1;\nconsole.log(x);\n// console.log(no)\n');
  const out = context(run('post-edit.js', edit(file), { env: { PATH: '' } }));
  assert.ok(out.includes('2: console.log(x);') && !out.includes('3:'), out);
});

// --- console-audit.js ---
test('console audit covers untracked files and works from a subfolder', () => {
  const d = gitRepo();
  put(path.join(d, 'sub', 'a.js'), 'console.log(1);\n');
  put(path.join(d, 'sub', 'new.ts'), 'console.log(2);\n');
  const msg = json(run('console-audit.js', { cwd: path.join(d, 'sub') })).systemMessage;
  assert.ok(msg.includes('sub/a.js') && msg.includes('sub/new.ts'), msg);
});

// --- session notes ---
test('a session note is saved on Stop and read back on SessionStart, per project', () => {
  const home = dir('home');
  const d = gitRepo();
  put(path.join(d, 'changed.js'));
  assert.strictEqual(run('session-end.js', { cwd: d }, { home }).code, 0);
  const out = run('session-start.js', { cwd: d }, { home }).stdout;
  assert.ok(out.includes('changed.js') && out.includes('Branch:'), out);
  assert.ok(!run('session-start.js', { cwd: dir() }, { home }).stdout.includes('changed.js'));
});

test('compaction is recorded and survives the next save', () => {
  const home = dir('home');
  const d = gitRepo();
  run('pre-compact.js', { cwd: d }, { home });
  run('session-end.js', { cwd: d }, { home });
  assert.ok(run('session-start.js', { cwd: d }, { home }).stdout.includes('Compacted at'));
});

// --- evaluate-session.js ---
test('long sessions get one /learn nudge, counting real prompts only', () => {
  const home = dir('home');
  const prompt = JSON.stringify({ type: 'user', message: { content: 'hi' } });
  const result = JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result' }] } });
  const short = put(path.join(dir(), 't.jsonl'), [...Array(5).fill(prompt), ...Array(20).fill(result)].join('\n'));
  const long = put(path.join(dir(), 't.jsonl'), Array(12).fill(prompt).join('\n'));
  const go = t => run('evaluate-session.js', { session_id: 's', transcript_path: t }, { home });
  assert.strictEqual(go(short).stdout, '');
  assert.ok(json(go(long)).systemMessage.includes('/learn'));
  assert.strictEqual(go(long).stdout, '');
});

// --- round two ---
test('dev server words inside quotes or a heredoc are not a dev server', () => {
  for (const c of ['git commit -m "docs; npm run dev"', "echo 'a && pnpm dev'", 'cat > x <<EOF\nnpm run dev\nEOF']) {
    assert.strictEqual(run('pre-bash.js', bash(c)).code, 0, c);
  }
  assert.strictEqual(run('pre-bash.js', bash('(cd web && npm run dev)')).code, 2);
});

test('a solution-style tsconfig still type checks the file', () => {
  const d = dir();
  put(path.join(d, 'tsconfig.json'), '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }');
  put(path.join(d, 'tsconfig.app.json'), '{}');
  const file = put(path.join(d, 'src', 'a.ts'));
  fakeTool(d, 'typescript', `if (process.argv.join(' ').includes('tsconfig.app.json')) { console.log('src/a.ts(1,1): error TS1: broken'); process.exit(2) }`);
  assert.ok(context(run('post-edit.js', edit(file))).includes('TS1'));
});

test('a formatter that fails says so', () => {
  const d = dir();
  const file = put(path.join(d, 'a.js'));
  fakeTool(d, 'prettier', `console.error('SyntaxError: nope');process.exit(2)`);
  assert.ok(context(run('post-edit.js', edit(file))).includes('SyntaxError: nope'));
});

test('the console warning is not repeated until the list changes', () => {
  const home = dir('home');
  const d = gitRepo();
  put(path.join(d, 'one.js'), 'console.log(1)');
  const go = () => run('console-audit.js', { cwd: d, session_id: 's' }, { home }).stdout;
  assert.ok(go().includes('one.js'));
  assert.strictEqual(go(), '');
  put(path.join(d, 'two.js'), 'console.log(2)');
  assert.ok(go().includes('two.js'));
});

test('no empty note is saved outside a git repository', () => {
  const home = dir('home');
  const d = dir();
  run('session-end.js', { cwd: d }, { home });
  assert.strictEqual(run('session-start.js', { cwd: d }, { home }).stdout.includes('Branch:'), false);
});

test('broken input never crashes a hook', () => {
  for (const f of fs.readdirSync(path.join(root, 'scripts', 'hooks'))) {
    assert.strictEqual(run(f, 'not json').code, 0, f);
  }
});

// --- round three ---
test('our own commands may write their reports', () => {
  const d = dir();
  for (const f of ['.reports/dead-code-analysis.md', 'docs/CODEMAPS/frontend.md']) {
    assert.strictEqual(run('pre-write.js', write(d, f)).code, 0, f);
  }
});

test('every spelling of the dev server is caught', () => {
  for (const c of ['yarn run dev', 'bun dev', 'npm run-script dev']) {
    assert.strictEqual(run('pre-bash.js', bash(c)).code, 2, c);
  }
});

test('module extensions are checked too', () => {
  for (const name of ['a.mjs', 'b.cjs', 'c.mts', 'd.cts']) {
    const file = put(path.join(dir(), name), 'console.log(1);\n');
    assert.ok(context(run('post-edit.js', edit(file))).includes('1: console.log(1);'), name);
  }
  const d = gitRepo();
  put(path.join(d, 'new.mjs'), 'console.log(1);\n');
  assert.ok((json(run('console-audit.js', { cwd: d })).systemMessage || '').includes('new.mjs'));
});

test('learned skills are counted where Claude Code loads them, and strays are reported', () => {
  const home = dir('home');
  put(path.join(home, '.claude', 'skills', 'learned-thing', 'SKILL.md'), '---\nname: learned-thing\n---\n');
  put(path.join(home, '.claude', 'skills', 'learned', 'old.md'));
  const out = run('session-start.js', { cwd: dir() }, { home }).stdout;
  assert.ok(out.includes('1 learned skill'), out);
  assert.ok(out.includes('not loaded'), out);
});

test('month-old notes and state files are cleared out', () => {
  const home = dir('home');
  const sessions = path.join(home, '.claude', 'sessions');
  const old = [put(path.join(sessions, '2000-01-01-x-session.tmp')), put(path.join(sessions, 'state', 'edits-old'))];
  const fresh = put(path.join(sessions, 'state', 'edits-new'));
  const past = new Date(Date.now() - 40 * 86400000);
  for (const f of old) fs.utimesSync(f, past, past);
  run('session-start.js', { cwd: dir() }, { home });
  for (const f of old) assert.ok(!fs.existsSync(f), f);
  assert.ok(fs.existsSync(fresh));
});

// --- checkpoint.js ---
function checkpoint(cwd, ...args) {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'checkpoint.js'), ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('a checkpoint never touches your files or your index', () => {
  const d = gitRepo();
  put(path.join(d, 'sub', 'a.js'), 'const a = 2;\n');
  put(path.join(d, 'untracked.js'), 'one\n');
  const status = () => execFileSync('git', ['status', '--porcelain'], { cwd: d, encoding: 'utf8' });
  const before = status();
  const made = checkpoint(d, 'create', 'core-done');
  assert.strictEqual(made.code, 0, made.out);
  assert.strictEqual(status(), before);
  put(path.join(d, 'untracked.js'), 'two\n');
  put(path.join(d, 'later.js'), 'x\n');
  const diff = checkpoint(path.join(d, 'sub'), 'diff', 'core-done').out;
  assert.ok(diff.includes('untracked.js') && diff.includes('later.js') && !diff.includes('a.js'), diff);
  assert.ok(checkpoint(d, 'list').out.includes('core-done'));
});

test('checkpoints work before the first commit, refuse bad names, and clear down', () => {
  const d = dir('empty');
  execFileSync('git', ['init', '-q'], { cwd: d });
  put(path.join(d, 'a.txt'), 'a');
  for (let i = 0; i < 7; i++) assert.strictEqual(checkpoint(d, 'create', `c${i}`).code, 0);
  assert.strictEqual(checkpoint(d, 'create', 'bad..name').code, 1);
  assert.strictEqual(checkpoint(d, 'diff', 'nope').code, 1);
  checkpoint(d, 'clear');
  assert.strictEqual(checkpoint(d, 'list').out.trim().split('\n').length, 5);
});

let passed = 0;
let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    passed++;
    console.log(`  ✓ ${t.name}`);
  } catch (err) {
    failed++;
    console.log(`  ✗ ${t.name}\n    ${err.message.split('\n')[0]}`);
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nPassed: ${passed}\nFailed: ${failed}`);
process.exit(failed ? 1 : 0);
