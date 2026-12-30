---
description: Fix build and type errors one at a time
argument-hint: "[build command]"
---

# Build and Fix

Build command given by the user, if any: $ARGUMENTS

1. **Find the real build command.** Use the one above, else the `build` or `typecheck` script in `package.json`, else the project's own tool (`cargo build`, `go build ./...`, `mvn compile`). Say which you picked.
2. **Run it once and keep the full output.** Count the errors and group them by file.
3. **Start at the root.** Fix missing modules, bad config and broken shared types first; one of those often causes dozens of the others.
4. **For each error:** read the code around it, say why it happens, make the smallest fix, run the build again.
5. **Stop and ask** if a fix makes the error count go up, the same error survives two attempts, or the fix would change behaviour or public types.

Never silence an error to get to green: no `any`, `@ts-ignore`, `as unknown as`, or loosened compiler settings unless the user agrees to that specific one.

Finish with: errors fixed, errors left, anything new, and the command that proves it.
