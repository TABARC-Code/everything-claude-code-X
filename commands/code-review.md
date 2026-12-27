---
description: Review changes for bugs, security and quality
argument-hint: "[base branch or paths]"
---

# Code Review

Scope given: $ARGUMENTS

1. **Get the whole change.** With no scope: `git status --porcelain` and `git diff HEAD`, and read untracked files too, which `git diff` leaves out. With a base branch: `git diff <base>...HEAD`.
2. **Understand it before judging it.** One sentence on what the change is for. Check how callers use anything whose behaviour or signature changed.
3. **Look for, in this order:**
   - **CRITICAL:** secrets in code, injection (SQL, shell, path), missing authentication or authorisation, data loss
   - **HIGH:** wrong results, unhandled failures, race conditions, missing tests for new behaviour
   - **MEDIUM:** hard to follow, duplicated, slow where it matters, poor accessibility
   - **LOW:** naming and style
4. **Verify each finding.** Trace the path that triggers it. If you can't name an input that goes wrong, label it a question, not a finding.
5. **Report**, most serious first: severity, `file:line`, what goes wrong and when, and the fix.

End with one verdict: **Block** (CRITICAL or HIGH open), **Fix soon** (MEDIUM only) or **Good**. "No findings" is a perfectly good answer. Don't invent some to look busy.

For anything touching auth, payments or user input, hand on to the `security-reviewer` agent.
