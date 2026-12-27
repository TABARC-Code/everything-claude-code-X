---
description: Restate the request, weigh risks and plan. No code until you say yes
argument-hint: "<what you want built>"
---

# Plan

Request: $ARGUMENTS

Invoke the `planner` agent, then show the user:

1. **The request in your own words**, and what's left unsaid.
2. **What's there now:** the files involved and patterns to follow.
3. **Approaches:** two or three, with what each costs, and your pick.
4. **Steps**, in order, each with its files and how you'll know it worked.
5. **Risks**, rated, with what you'd do about each.

Then stop. No code until the user says yes. "modify: ...", "different approach" or "skip step 2" mean revise and ask again.

Afterwards: `/tdd` to build it, `/build-fix` if the build breaks, `/code-review` when done.
