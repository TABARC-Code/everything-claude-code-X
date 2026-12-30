---
description: Build test-first - failing test, smallest code, tidy
argument-hint: "<behaviour you want>"
---

# TDD

What to build: $ARGUMENTS

Invoke the `tdd-guide` agent and follow the `tdd-workflow` skill. The loop, one behaviour at a time:

1. **Shape:** types or signature only.
2. **Red:** write one test. Run it. It must fail, and for the reason you expect.
3. **Green:** the least code that passes. Run it.
4. **Tidy:** improve names and shape with the tests green. Run them again.
5. Next behaviour: edge cases, errors, boundaries.

For a bug, the first test reproduces it.

Show the command and its real output at red and at green. Aim for 80% coverage, and every branch of anything handling money, auth or deletion. Coverage is a torch, not a target: a line run is not a line checked.

Related: `/plan` first, `/e2e` for whole journeys, `/test-coverage` for the gaps.
