/**
 * Tests for the sound-department plugin: shape, two-way links, and that the scripts work.
 *
 * Run with: node tests/sound/sound.test.js
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..', '..', 'plugins', 'sound-department');
const skills = path.join(root, 'skills');
const names = fs.readdirSync(skills);
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const links = (n, label) => {
  const line = read(skills, n, 'SKILL.md').split('\n').find(l => l.startsWith(`**${label}:**`)) || '';
  return [...line.matchAll(/`([a-z-]+)`/g)].map(m => m[1]);
};

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sound-'));
const py = (script, ...args) => spawnSync('python3', ['-B', path.join(root, script), ...args], { encoding: 'utf8' });
const ok = r => assert.strictEqual(r.status, 0, r.stderr || r.stdout);

for (const n of names) {
  test(`${n}: shape, docs and two-way links`, () => {
    const text = read(skills, n, 'SKILL.md');
    assert.ok(text.includes(`name: ${n}`) && /^description: Use when /m.test(text), 'frontmatter');
    for (const part of ['## How this skill connects', '1. **Think**', '**Keep (+):**', '**Change (-):**']) assert.ok(text.includes(part), part);
    for (const f of ['README.md', 'DESCRIPTION.md']) assert.ok(fs.existsSync(path.join(skills, n, f)), f);
    assert.ok(links(n, 'Gives to').length && links(n, 'Takes from').length, 'unlinked');
    for (const to of links(n, 'Gives to')) assert.ok(links(to, 'Takes from').includes(n), `${to} doesn't list ${n}`);
    for (const from of links(n, 'Takes from')) assert.ok(links(from, 'Gives to').includes(n), `${from} doesn't list ${n}`);
  });
}

test('commands have descriptions and point at real scripts', () => {
  for (const f of fs.readdirSync(path.join(root, 'commands'))) {
    const text = read(root, 'commands', f);
    assert.ok(/^---\ndescription: \S/.test(text), f);
    for (const m of text.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([\w/.-]+\.py)/g)) assert.ok(fs.existsSync(path.join(root, m[1])), m[1]);
  }
});

const hasPython = spawnSync('python3', ['--version']).status === 0;
const scriptTest = (name, fn) => hasPython && test(name, fn);

scriptTest('brief: only an owner yes on complete answers counts, and edits make it stale', () => {
  const file = path.join(tmp(), 'brief.json');
  const brief = (...a) => py('skills/sound-interview/scripts/brief.py', a[0], file, ...a.slice(1));
  assert.notStrictEqual(brief('init', '--name', 'T', '--kind', 'agent', '--respondent', 'bot').status, 0, 'agent interview with no owner');
  ok(brief('init', '--name', 'T', '--kind', 'agent', '--respondent', 'bot', '--owner', 'Sam'));
  assert.notStrictEqual(brief('confirm', '--by', 'Sam', '--words', 'yes').status, 0, 'confirmed with gaps');
  for (const q of ['type', 'style', 'player', 'feeling', 'loop', 'states', 'access', 'rights']) ok(brief('answer', q, 'x', '--basis', 'stated', '--source', 'chat'));
  assert.notStrictEqual(brief('answer', 'loop', 'x', '--basis', 'stated').status, 0, 'stated with no source');
  assert.notStrictEqual(brief('confirm', '--by', 'bot', '--words', 'yes').status, 0, 'agent confirmed');
  assert.notStrictEqual(brief('confirm', '--by', 'Owner', '--words', 'yes').status, 0, 'someone else confirmed');
  assert.notStrictEqual(brief('confirm', '--by', 'Sam', '--words', 'yes, but no, I am guessing').status, 0, 'conditional yes');
  assert.notStrictEqual(brief('confirm', '--by', 'Sam', '--words', 'sounds good').status, 0, 'soft yes');
  ok(brief('confirm', '--by', 'Sam', '--words', 'Yes, do it'));
  ok(brief('goal', 'clicks', '--done', 'heard'));
  ok(brief('goal', 'clicks', '--priority', '1'));
  assert.ok(brief('show').stdout.includes('goal P1'), 'priority not updated');
  ok(brief('answer', 'loop', 'y', '--basis', 'guess'));
  assert.ok(brief('show').stdout.includes('STALE'));
  assert.ok(brief('next').stdout.includes('Check this guess'));
});

scriptTest('compose: writes wav, midi and stems, warns off key, refuses to overwrite', () => {
  const dir = tmp();
  const score = path.join(dir, 's.json');
  fs.writeFileSync(score, JSON.stringify({ tempo: 120, key: 'C major', loop: true, tracks: [
    { name: 'lead', voice: 'square', notes: 'C4:1 F#4:1' },
    { name: 'beat', voice: 'drum', notes: 'kick:1 hat:1' }] }));
  const run = () => py('skills/composer/scripts/compose.py', score, path.join(dir, 'o'), '--stems');
  const first = run();
  ok(first);
  assert.ok(first.stdout.includes('outside C major'));
  for (const f of ['o.wav', 'o_lead.wav', 'o_beat.wav']) assert.strictEqual(fs.statSync(path.join(dir, f)).size, 44 + 44100 * 2, f);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'o.mid')).toString('latin1', 0, 4), 'MThd');
  assert.notStrictEqual(run().status, 0);
});

scriptTest('alerts: every profile gives four distinct rhythms that pass the cue check', () => {
  for (const profile of ['standard', 'gentle', 'low']) {
    const dir = tmp();
    ok(py('skills/accessible-sound/scripts/alerts.py', dir, '--profile', profile));
    const buzz = JSON.parse(read(dir, `vibration_${profile}.json`));
    assert.strictEqual(new Set(Object.values(buzz).map(String)).size, 4);
    assert.ok(fs.statSync(path.join(dir, `${profile}_info.wav`)).size < 44 + 44100 * 2, 'dead air after the alert');
    assert.ok(Object.values(buzz).every(p => p.every(ms => ms >= 0)));
    ok(py('skills/game-audio-maestro/scripts/cue_check.py', path.join(dir, `cues_${profile}.csv`), dir));
  }
});

scriptTest('bundle has exactly one SKILL.md and every part its router names', () => {
  const out = path.join(tmp(), 'b.skill');
  ok(py('scripts/build_skill.py', out));
  const list = spawnSync('python3', ['-c', 'import sys,zipfile;print("\\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))', out], { encoding: 'utf8' }).stdout.split('\n');
  assert.strictEqual(list.filter(f => f.endsWith('SKILL.md')).length, 1);
  for (const n of names) {
    assert.ok(list.includes(`sound-department/parts/${n}/GUIDE.md`), n);
    assert.ok(read(root, 'claude-skill', 'SKILL.md').includes(`parts/${n}/GUIDE.md`), `router misses ${n}`);
  }
});

let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    console.log(`  ✓ ${t.name}`);
  } catch (err) {
    failed++;
    console.log(`  ✗ ${t.name}\n    ${err.message.split('\n')[0]}`);
  }
}
console.log(`\nPassed: ${tests.length - failed}\nFailed: ${failed}`);
process.exit(failed ? 1 : 0);
