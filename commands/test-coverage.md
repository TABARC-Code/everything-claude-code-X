---
description: Find coverage gaps and write the missing tests
argument-hint: "[path]"
---

# Test Coverage

Limit to this path, if given: $ARGUMENTS

1. Run coverage with the project's runner. Through a package script, flags go after `--`:
   ```bash
   npm test -- --coverage
   ```
   Vitest may need `@vitest/coverage-v8`; ask before installing it.
2. Read the report. Rank gaps by risk, not percentage: money, auth, data changes and error handling first.
3. For each, write tests that assert behaviour. A test that only runs lines to move the number is worse than none.
4. Run them. If a new test shows a real bug, report it; don't bend the test to match.
5. Show before and after, and name what's still uncovered and why.

Target 80% unless the project sets its own.
