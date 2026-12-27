---
description: Find the cause of a bug before changing anything
argument-hint: "<what is going wrong>"
---

# Debug

The problem: $ARGUMENTS

Use the `root-cause-debugging` skill from this plugin. In short:

1. Reproduce it. No reproduction, no fix.
2. Read the whole error, then check what changed recently.
3. State one theory and what you'd expect to see if it's true.
4. Test that theory with the smallest experiment.
5. Write a failing test, fix the cause, watch it pass.

If two fixes have failed, stop patching and question the theory.
