/**
 * Tests for the skills: shape, two-way links, and every bug we've already met.
 *
 * Run with: node tests/skills/skills.test.js
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', '..', 'skills');
const names = fs.readdirSync(dir).filter(n => fs.existsSync(path.join(dir, n, 'SKILL.md')));
const read = n => fs.readFileSync(path.join(dir, n, 'SKILL.md'), 'utf8');
const links = (n, label) => {
  const line = read(n).split('\n').find(l => l.startsWith(`**${label}:**`)) || '';
  return [...line.matchAll(/`([a-z-]+)`/g)].map(m => m[1]);
};

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

for (const n of names) {
  test(`${n}: name matches and description says when to use it`, () => {
    const head = read(n).match(/^---\n([\s\S]*?)\n---/);
    assert.ok(head, 'no frontmatter');
    assert.ok(head[1].includes(`name: ${n}`), 'wrong name');
    assert.ok(/^description: Use when /m.test(head[1]), 'description should start "Use when"');
  });

  test(`${n}: has a sequence, links both ways and a feedback loop`, () => {
    const text = read(n);
    for (const part of ['## How this skill connects', '1. **Think**', '**Takes from:**', '**Gives to:**', '**Keep (+):**', '**Change (-):**']) {
      assert.ok(text.includes(part), `missing ${part}`);
    }
    for (const to of links(n, 'Gives to')) assert.ok(links(to, 'Takes from').includes(n), `${to} doesn't list ${n}`);
    for (const from of links(n, 'Takes from')) assert.ok(links(from, 'Gives to').includes(n), `${from} doesn't list ${n}`);
  });
}

// --- bugs we've met. Each was wrong in a way you could paste into a project ---
const never = (n, pattern, why) => test(`${n}: ${why}`, () => assert.ok(!pattern.test(read(n)), why));
const always = (n, pattern, why) => test(`${n}: ${why}`, () => assert.ok(pattern.test(read(n)), why));

never('security-review', /import \{ verify \} from '@solana\/web3\.js'/, 'wallet check uses a function that exists');
never('security-review', /unsafe-eval|script-src[^\n]*unsafe-inline/, 'content security policy blocks inline script');
always('security-review', /requester\?\.role/, 'authorisation copes with a missing user');
never('security-review', /error\.errors/, 'zod errors read from .issues');
never('coding-standards', /error\.errors/, 'zod errors read from .issues');
never('backend-patterns', /error\.errors/, 'zod errors read from .issues');
never('tdd-workflow', /coverageThresholds/, 'jest coverage key is spelt right');
never('tdd-workflow', /waitForTimeout/, 'no fixed sleeps in browser tests');
never('backend-patterns', /scoreA - scoreB/, 'best search match comes first');
never('backend-patterns', /VALUES \(market_data\)|'success', false/, 'transaction inserts rows and lets errors out');
never('backend-patterns', /requirePermission\('delete'\)\(async/, 'permission wrapper wraps a handler');
never('frontend-patterns', /\[fetcher, options\]/, 'data hook does not refetch forever');
never('frontend-patterns', /return markets\.sort/, 'sorting does not mutate state');
never('coding-standards', /return markets\.sort/, 'sorting does not mutate state');
never('clickhouse-io', /'\$\{trade\./, 'no values pasted into SQL');
never('clickhouse-io', /min\(toDate\(timestamp\)\) AS signup_date/, 'retention finds the real signup date');
never('clickhouse-io', /GROUP BY session_id;\n```\n\n### Cohort/, 'funnel counts sessions, not rows per session');
never('clickhouse-io', /high cardinality first/, 'ordering key goes low cardinality first');
always('verification-loop', /set -o pipefail/, 'a failed build is not hidden by tail');
never('backend-patterns', /SELECT \* FROM jsonb_populate_record/, 'inserts name their columns, so defaults survive');
always('backend-patterns', /algorithms: \['HS256'\]/, 'jwt algorithm is pinned');
always('backend-patterns', /findByIds\(ids: string\[\]\)/, 'repository declares the method the service calls');
always('frontend-patterns', /latestRef/, 'a slow old response cannot overwrite a newer one');
never('frontend-patterns', /<p>\{this\.state\.error\?\.message\}/, 'error boundary does not show internals');
never('coding-standards', /const body = await request\.json\(\)\n\n  try/, 'bad JSON is caught');
never('clickhouse-io', /ORDER BY \(user_id, event_id, timestamp\)/, 'duplicates actually collapse');
never('verification-loop', /grep -rln "sk-"/, 'secret search does not match every "task-"');
always('continuous-learning', /learned-<name>\/SKILL\.md/, 'learned skills go where they are loaded');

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
