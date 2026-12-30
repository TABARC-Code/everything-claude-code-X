---
description: Run build, types, lint, tests and a diff check
argument-hint: "quick|full|pre-commit|pre-pr"
---

# Verify

Mode: $ARGUMENTS

| Mode | Runs |
|------|------|
| `quick` | build, types |
| `full` (default, or nothing given) | everything below except 7 |
| `pre-commit` | types, lint, secrets, logs, git status |
| `pre-pr` | everything, including 7 |

Use the project's own commands. A step it doesn't have is **SKIPPED**, never OK.

1. **Build.** If it fails, stop and report.
2. **Types**, with `file:line` for errors.
3. **Lint.**
4. **Tests**, with counts and coverage if configured.
5. **Secrets and logs:** search changed and untracked files. Name the file and line; never print the secret.
6. **Git status:** what's uncommitted.
7. **Security pass:** the project's dependency audit, plus the `security-review` skill over the diff.

```
VERIFICATION: PASS | FAIL

Build:    OK | FAIL | SKIPPED
Types:    OK | n errors | SKIPPED
Lint:     OK | n issues | SKIPPED
Tests:    x/y passed, z% coverage | SKIPPED
Secrets:  OK | n found
Logs:     OK | n console.log
Audit:    OK | n issues | SKIPPED

Ready for PR: YES | NO
```

Then the failures, with fixes.
