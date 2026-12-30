---
description: Snapshot the working tree, or compare against an earlier snapshot
argument-hint: "create|diff|list|clear [name]"
---

# Checkpoint

Arguments: $ARGUMENTS

Run the script with those arguments, quoting the name:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/checkpoint.js" create "core-done"
```

| Command | What happens |
|---------|--------------|
| `create <name>` | Saves everything on disk, untracked files included, under `refs/checkpoints/<name>` |
| `diff <name>` | Shows what has changed since that snapshot |
| `list` | Name, time and the commit you were on |
| `clear` | Keeps the newest five |

It never stashes, commits on your branch or touches what you've staged. The refs are local only.

With no arguments, run `list`.

Before `create`, a quick build is worth it: say so if the tree is broken, but save it anyway, because a broken state is sometimes the one you want back.

To get a file back: `git restore --source=refs/checkpoints/<name> -- <file>`. That overwrites the current copy, so show the diff and ask first.
