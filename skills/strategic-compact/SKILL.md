---
name: strategic-compact
description: Use when a long session is slowing down or you are moving from one phase of work to the next.
---

# Strategic Compact Skill

Suggests manual `/compact` at strategic points in your workflow rather than relying on arbitrary auto-compaction.

## Why Strategic Compaction?

Auto-compaction triggers at arbitrary points:
- Often mid-task, losing important context
- No awareness of logical task boundaries
- Can interrupt complex multi-step operations

Strategic compaction at logical boundaries:
- **After exploration, before execution** - Compact research context, keep implementation plan
- **After completing a milestone** - Fresh start for next phase
- **Before major context shifts** - Clear exploration context before different task

## How It Works

`scripts/hooks/suggest-compact.js` runs on PreToolUse (Edit/Write) and:

1. **Tracks edits** - Counts Edit and Write calls in the session
2. **Threshold detection** - Suggests at configurable threshold (default: 50 calls)
3. **Periodic reminders** - Reminds every 25 calls after threshold

## Hook Setup

These hooks ship with the plugin, so installing it is all you need. Installing by hand? Copy the entry below into `~/.claude/settings.json` and point it at your clone of this repo.

```json
{
  "hooks": {
    "PreToolUse": [{
      "matcher": "Edit|Write",
      "hooks": [{
        "type": "command",
        "command": "node \"/path/to/tabarc-workbench/scripts/hooks/suggest-compact.js\""
      }]
    }]
  }
}
```

## Configuration

Environment variables:
- `COMPACT_THRESHOLD` - Tool calls before first suggestion (default: 50)

## Best Practices

1. **Compact after planning** - Once plan is finalized, compact to start fresh
2. **Compact after debugging** - Clear error-resolution context before continuing
3. **Don't compact mid-implementation** - Preserve context for related changes
4. **Read the suggestion** - The hook tells you *when*, you decide *if*

## Related

- Memory persistence hooks - For state that survives compaction

## How this skill connects

1. **Think**: is this a real break between phases?
2. **Do**: note what must survive
3. **Check**: compact, then check the note is enough

**Takes from:** nothing, it starts the chain
**Gives to:** `continuous-learning`

It runs both ways. If a later skill finds a problem, take it back to the one that should have caught it.

This skill is never finished:

- **Keep (+):** when something here saved you, note why and make it easier to find.
- **Change (-):** when it misled you or got skipped, fix it, and add a check to `tests/skills/skills.test.js` so it stays fixed.
