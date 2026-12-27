---
name: root-cause-debugging
description: Use when something is broken, flaky or behaving oddly, before proposing any fix.
---

# Root Cause Debugging

A fix you can't explain is a coincidence. Find the cause first.

## 1. Reproduce

Get one command that fails. Note what you expected, what happened and the exact message. Can't reproduce it? Add logging at the boundaries and wait for it; don't guess.

## 2. Read and narrow

- Read the whole error and the first frame that's your code.
- What changed? `git log`, `git diff`, dependency versions, config, data.
- Halve the space: does it fail in the service, the query or the page? `git bisect run <command>` finds the commit for you.
- Compare with something similar that works, and list every difference.

## 3. One theory at a time

Write it down: "X causes this because Y. If so, Z will happen." Then run the cheapest thing that could prove it wrong. Change one thing. If it was wrong, undo the change before trying the next.

## 4. Fix the cause

1. Write a test that fails for this reason.
2. Fix it where the bad value is born, not where it blows up.
3. Run that test, then the whole suite.
4. Look for the same mistake elsewhere.

## Stop signs

| You catch yourself | Do this |
|--------------------|---------|
| adding a retry or sleep for a flaky test | find what you're really waiting for |
| wrapping it in try/catch | find out why it throws |
| on the third patch | question the design and tell the user |
| "it works now" with no idea why | it isn't fixed |

## Usual suspects

Stale cache or build output, a different environment variable, time zones, a missing `await`, shared mutable state, ordering you assumed, and the test that was passing for the wrong reason.

## How this skill connects

1. **Think**: what would have to be true for this to happen?
2. **Do**: run the experiment that could say no
3. **Check**: the new test failed before the fix and passes after

**Takes from:** `verification-loop`
**Gives to:** `tdd-workflow`

It runs both ways. If a later skill finds a problem, take it back to the one that should have caught it.

This skill is never finished:

- **Keep (+):** when something here saved you, note why and make it easier to find.
- **Change (-):** when it misled you or got skipped, fix it, and add a check to `tests/skills/skills.test.js` so it stays fixed.
