#!/usr/bin/env node
// PostToolUse (Bash): after "gh pr create", pass the link back.

const { main, addContext } = require('../lib/hook');

main(input => {
  if (!/\bgh pr create\b/.test(input.tool_input?.command || '')) return null;
  const m = String(input.tool_response?.stdout || '').match(/https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/(\d+)/);
  if (!m) return null;
  return addContext('PostToolUse', `PR created: ${m[0]}\nTo look at it: gh pr view ${m[2]} --repo ${m[1]}`);
});
