---
description: Define, check and report evals for a feature
argument-hint: "define|check|report|list|clean [feature]"
---

# Eval

Arguments: $ARGUMENTS

Follow the `eval-harness` skill. Files live in `.claude/evals/`.

| Command | What to do |
|---------|------------|
| `define <name>` | Write `<name>.md` from the template below, then ask the user to confirm the criteria |
| `check <name>` | Run every eval, append date, commit and result to `<name>.log`, report passing counts |
| `report <name>` | Summarise from the log: pass@1, pass@3, pass^3, and SHIP, NEEDS WORK or BLOCKED |
| `list` | Each eval with its latest result (the default) |
| `clean` | Keep the last ten runs in each log |

```markdown
## EVAL: feature-name
Created: YYYY-MM-DD

### Capability
- [ ] <behaviour> | check: <command or what to look at>

### Regression
- [ ] <existing behaviour> | check: <command>

### Pass mark
- capability: pass@3 of 90% or better
- regression: pass^3 of 100%
```

Every line needs a check. A figure you didn't measure doesn't go in the report: three runs means three runs.
