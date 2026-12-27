---
description: Run a chain of agents over one task
argument-hint: "feature|bugfix|refactor|security|custom <task>"
---

# Orchestrate

Request: $ARGUMENTS

| Workflow | Chain |
|----------|-------|
| `feature` | planner, tdd-guide, code-reviewer, security-reviewer |
| `bugfix` | planner, tdd-guide, code-reviewer |
| `refactor` | architect, tdd-guide, code-reviewer |
| `security` | security-reviewer, architect, code-reviewer |
| `custom "a,b,c"` | the agents you list, in order |

The agents come from this plugin, so their full names carry its prefix.

## Rules of the chain

1. After **planner** or **architect**, stop and get the user's yes before any code is written.
2. Give each agent the task, the previous handoff and the files that matter. It starts cold.
3. **It runs both ways.** If a later agent finds a flaw in the plan or the code, send it back to the agent that owns it, then carry on. Two round trips at most, then ask the user.
4. Only reviewers that don't edit files may run side by side.

## Handoff

```markdown
## HANDOFF: <from> to <to>
Done:
Found:
Files changed:
Still open:
Suggested next:
```

## Final report

Task, chain run, what changed, test results with the command used, open findings, and one of **SHIP**, **NEEDS WORK** or **BLOCKED**.
