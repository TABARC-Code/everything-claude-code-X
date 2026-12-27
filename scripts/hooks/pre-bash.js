#!/usr/bin/env node
// PreToolUse (Bash): keep dev servers somewhere you can read their logs.

const { main, tellUser } = require('../lib/hook');

// Anchored to the start of a command, so grepping or echoing the words is fine.
const at = body => new RegExp(`^(?:\\w+=\\S*\\s+)*(?:${body})(?=[\\s:]|$)`);
const DEV = at('npm run(?:-script)? dev|pnpm(?: run)? dev|yarn(?: run)? dev|bun(?: run)? dev');
const LONG = at('(?:npm|pnpm|bun) (?:install|test)|yarn(?: install| test)?|cargo build|make|docker|pytest|vitest|playwright');
const PUSH = at('git push');

// Words inside quotes or a heredoc are text, not commands.
const bare = command => command
  .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?^\s*\2\s*$/gm, '')
  .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, '""');

main(input => {
  const { command = '', run_in_background: background } = input.tool_input || {};
  const parts = bare(command).split(/&&|\|\||[;|\n]/).map(s => s.replace(/^[\s({]+|[\s)}]+$/g, ''));
  const runs = re => parts.some(p => re.test(p));
  const noTmux = !process.env.TMUX && process.platform !== 'win32';

  // Background tasks already keep their output, so they're allowed.
  if (noTmux && !background && runs(DEV)) {
    return {
      block: '[Hook] Dev server blocked so its logs are not lost. Run it in the background, or:\n' +
        'tmux new-session -d -s dev "npm run dev"   then   tmux attach -t dev'
    };
  }

  const notes = [];
  if (noTmux && !background && runs(LONG)) notes.push('Long command outside tmux: tmux new -s dev keeps it alive.');
  if (runs(PUSH)) notes.push('About to push: have you reviewed the diff?');
  return notes.length ? tellUser(notes.join('\n')) : null;
});
