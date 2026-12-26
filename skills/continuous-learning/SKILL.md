---
name: continuous-learning
description: Use when a session has solved something worth keeping, or when setting up the /learn nudge.
---

# Continuous Learning Skill

Automatically checks coding sessions to extract reusable patterns that can be saved as learned skills.

## How It Works

A **Stop hook** checks after each response. Once a session is long enough, it suggests `/learn`, one time. It never writes a skill on its own.

1. **Session length**: counts your messages (default threshold: 10)
2. **Nudge**: suggests running `/learn`
3. **Skill extraction**: `/learn` drafts the skill and asks before saving to `~/.claude/skills/learned/`

## Configuration

Edit `config.json` to customize:

```json
{
  "min_session_length": 10,
  "extraction_threshold": "medium",
  "auto_approve": false,
  "learned_skills_path": "~/.claude/skills/learned/",
  "patterns_to_detect": [
    "error_resolution",
    "user_corrections",
    "workarounds",
    "debugging_techniques",
    "project_specific"
  ],
  "ignore_patterns": [
    "simple_typos",
    "one_time_fixes",
    "external_api_issues"
  ]
}
```

## Pattern Types

| Pattern | Description |
|---------|-------------|
| `error_resolution` | How specific errors were resolved |
| `user_corrections` | Patterns from user corrections |
| `workarounds` | Solutions to framework/library quirks |
| `debugging_techniques` | Effective debugging approaches |
| `project_specific` | Project-specific conventions |

## Hook Setup

These hooks ship with the plugin, so installing it is all you need. Installing by hand? Copy the entry below into `~/.claude/settings.json` and point it at your clone of this repo.

```json
{
  "hooks": {
    "Stop": [{
      "matcher": "*",
      "hooks": [{
        "type": "command",
        "command": "node \"/path/to/tabarc-workbench/scripts/hooks/evaluate-session.js\""
      }]
    }]
  }
}
```

## Why Stop Hook?

- **Lightweight**: A quick count after each response
- **Non-blocking**: Doesn't add latency to every message
- **Complete context**: Has access to full session transcript

## Related

- `/learn` command - Manual pattern extraction mid-session

## How this skill connects

1. **Think**: would this save time again, or was it a one-off?
2. **Do**: draft it with /learn and check for secrets
3. **Check**: approve it, then use it and see if it helps

**Takes from:** `verification-loop`, `strategic-compact`
**Gives to:** `coding-standards`, `barnaby`

It runs both ways. If a later skill finds a problem, take it back to the one that should have caught it.

This skill is never finished:

- **Keep (+):** when something here saved you, note why and make it easier to find.
- **Change (-):** when it misled you or got skipped, fix it, and add a check to `tests/skills/skills.test.js` so it stays fixed.
