/**
 * Checks for the rest of the package: commands, server configs, examples.
 *
 * Run with: node tests/skills/repo.test.js
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const servers = JSON.parse(read('mcp-configs/mcp-servers.json')).mcpServers;

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

for (const f of fs.readdirSync(path.join(root, 'commands'))) {
  test(`${f}: has a description`, () => {
    assert.ok(/^---\n(?:.*\n)*?description: \S.*\n(?:.*\n)*?---\n/.test(read(`commands/${f}`)), 'no description');
  });
}

for (const [name, server] of Object.entries(servers)) {
  if (server.command !== 'npx') continue;
  test(`${name}: package is pinned to a version`, () => {
    const pkg = server.args.find(a => !a.startsWith('-'));
    assert.ok(/.@\d+\.\d+\.\d+$/.test(pkg), `${pkg} floats to whatever was published today`);
  });
}

test('no deprecated or missing server packages', () => {
  const text = read('mcp-configs/mcp-servers.json');
  for (const bad of ['server-github', '@railway/mcp-server', '@context7/mcp-server']) {
    assert.ok(!text.includes(bad), bad);
  }
});

test('tdd guide has no fixed sleep', () => assert.ok(!/waitForTimeout/.test(read('agents/tdd-guide.md'))));
test('e2e runner uses real Playwright options', () => assert.ok(!/videosPath/.test(read('agents/e2e-runner.md'))));

test('code blocks labelled json really are json', () => {
  const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e =>
    e.name === '.git' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
  const broken = [];
  for (const f of walk('.')) {
    for (const m of read(f).matchAll(/^```json\n([\s\S]*?)^```/gm)) {
      try { JSON.parse(m[1]); } catch { broken.push(f); }
    }
  }
  assert.deepStrictEqual(broken, []);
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
