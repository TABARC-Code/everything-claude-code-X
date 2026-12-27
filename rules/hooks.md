# Hooks

What this plugin's hooks actually do, so you know what to expect.

| When | What | Blocks? |
|------|------|---------|
| before Bash | dev server outside tmux; reminders for long commands and pushes | dev server only |
| before Write | stray new `.md` or `.txt` files | yes |
| before Edit or Write | suggests `/compact` now and then | no |
| after Bash | hands back the link from `gh pr create` | no |
| after Edit or Write | project's Prettier and tsc, `console.log` check | no |
| session start | last note for this project | no |
| stop | saves the note, `console.log` audit, one `/learn` nudge | no |
| before compaction | records that it happened | no |

A blocked action is a message, not a puzzle. Don't work round it; do what it says or ask the user.

## Permissions

Allow specific tools you trust in settings. Never run with `--dangerously-skip-permissions` outside a throwaway sandbox.
