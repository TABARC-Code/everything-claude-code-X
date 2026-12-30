---
name: verification-loop
description: Use when you think a change is finished, and before opening a pull request.
---

# Verification Loop Skill

A comprehensive verification system for coding sessions.

## When to Use

Invoke this skill:
- After completing a feature or significant code change
- Before creating a PR
- When you want to ensure quality gates pass
- After refactoring

## Verification Phases

### Phase 1: Build Verification
```bash
set -o pipefail   # or head and tail hide a failure
# Check if project builds
npm run build 2>&1 | tail -20
# OR
pnpm build 2>&1 | tail -20
```

If build fails, STOP and fix before continuing.

### Phase 2: Type Check
```bash
set -o pipefail   # or head and tail hide a failure
# TypeScript projects
npx tsc --noEmit 2>&1 | head -30

# Python projects
pyright . 2>&1 | head -30
```

Report all type errors. Fix critical ones before continuing.

### Phase 3: Lint Check
```bash
set -o pipefail   # or head and tail hide a failure
# JavaScript/TypeScript
npm run lint 2>&1 | head -30

# Python
ruff check . 2>&1 | head -30
```

### Phase 4: Test Suite
```bash
set -o pipefail   # or head and tail hide a failure
# Run tests with coverage
npm run test -- --coverage 2>&1 | tail -50

# Check coverage threshold
# Target: 80% minimum
```

Report:
- Total tests: X
- Passed: X
- Failed: X
- Coverage: X%

### Phase 5: Security Scan
```bash
# Check for secrets (file names only, so the secret is not printed)
git grep -lIE --untracked "sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16}|PRIVATE KEY-----"
git grep -lIiE --untracked "(api[_-]?key|secret|password)[\"' ]*[:=] *[\"'][A-Za-z0-9_/+.-]{12,}"

# Check for console.log
grep -rn "console.log" --include="*.ts" --include="*.tsx" src/ 2>/dev/null | head -10
```

### Phase 6: Diff Review
```bash
# Show what changed
git status --porcelain        # includes new files, which diff leaves out
git diff HEAD --stat          # not yet committed
git diff main...HEAD --stat   # the whole branch; use your base branch
```

Review each changed file for:
- Unintended changes
- Missing error handling
- Potential edge cases

## Output Format

After running all phases, produce a verification report:

```
VERIFICATION REPORT
==================

Build:     [PASS/FAIL]
Types:     [PASS/FAIL] (X errors)
Lint:      [PASS/FAIL] (X warnings)
Tests:     [PASS/FAIL] (X/Y passed, Z% coverage)
Security:  [PASS/FAIL] (X issues)
Diff:      [X files changed]

Overall:   [READY/NOT READY] for PR

Issues to Fix:
1. ...
2. ...
```

## Continuous Mode

For long sessions, run verification every 15 minutes or after major changes:

```markdown
Set a mental checkpoint:
- After completing each function
- After finishing a component
- Before moving to next task

Run: /verify
```

## Integration with Hooks

This skill complements PostToolUse hooks but provides deeper verification.
Hooks catch issues immediately; this skill provides comprehensive review.

## How this skill connects

1. **Think**: what did this change, and what could it break?
2. **Do**: run build, types, lint, tests and the diff
3. **Check**: report what failed, not just what passed

**Takes from:** `security-review`, `tdd-workflow`, `eval-harness`
**Gives to:** `continuous-learning`, `git-workflow`, `root-cause-debugging`

It runs both ways. If a later skill finds a problem, take it back to the one that should have caught it.

This skill is never finished:

- **Keep (+):** when something here saved you, note why and make it easier to find.
- **Change (-):** when it misled you or got skipped, fix it, and add a check to `tests/skills/skills.test.js` so it stays fixed.
