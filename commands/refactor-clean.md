---
description: Find and remove dead code, testing as you go
argument-hint: "[path]"
---

# Refactor Clean

Limit to this path, if given: $ARGUMENTS

1. **Green first.** Run the tests. If they fail, or there are none, say so and only report; delete nothing.
2. **Detect:** `npx knip` covers unused files, exports and dependencies. Ask before it downloads anything.
3. **Sort** the findings into `.reports/dead-code-analysis.md`:
   - **Safe:** nothing refers to it
   - **Check:** could be loaded by name (routes, plugins, dynamic imports, config)
   - **Leave:** public API, entry points, migrations
4. **Confirm each** with a text search for the name, including strings.
5. **Show the list and ask** before deleting.
6. **Delete in small batches**, testing after each. If a batch fails, put that batch back and note why.

Finish with what went, what stayed and why.
