---
description: Save a reusable pattern from this session as a skill
argument-hint: "[what to save]"
---

# /learn

Focus, if the user gave one: $ARGUMENTS

## Is it worth keeping?

Look for a root cause that took real work to find, a library quirk, a correction the user made, or a convention of this project. Skip typos, one-off outages and anything the docs say on page one. "Nothing here worth keeping" is a fine result.

## Write it

One pattern per skill. The path matters: Claude Code only loads `~/.claude/skills/<name>/SKILL.md`, so use

`~/.claude/skills/learned-<short-name>/SKILL.md`

```markdown
---
name: learned-short-name
description: Use when <the symptom or situation that should bring this to mind>
---

# <Name>

**Learnt:** <date> in <kind of project>

## Problem
## Solution
## Example
## How to tell it worked

This skill is never finished:
- **Keep (+):** when it saved you, note why.
- **Change (-):** when it misled you, fix it or delete it.
```

## Before saving

1. Check for an existing `learned-*` skill on the same thing and improve that one instead.
2. Take out secrets, tokens, customer names, internal hostnames and pasted logs.
3. Show the draft and ask. Save only on a yes.
