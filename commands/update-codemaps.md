---
description: Refresh the architecture maps from the source
argument-hint: "[area]"
---

# Update Codemaps

Area, if only one: $ARGUMENTS

Use the `doc-updater` agent.

1. Read the code: entry points, routes, data models, and who imports what.
2. Write short maps under `docs/CODEMAPS/`: `INDEX.md`, then one per area that exists. Don't create empty ones.
3. Each map: date, entry points, main modules and what they're for, data flow, outside services. Structure, not implementation.
4. Check every path you name actually exists.
5. If more than about a third of a map would change, show the diff and ask first.

If the project already keeps maps somewhere else, update those.
