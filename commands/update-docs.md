---
description: Sync the docs with package.json and the example env file
---

# Update Docs

The source of truth is the code: `package.json` scripts, `.env.example`, and the config files.

1. List the docs that exist. Update those before adding new ones.
2. Scripts table: name, what it does, when you'd run it. Read the script; don't guess from its name.
3. Environment variables: name, purpose, required or not, format. Never copy values from a real `.env`.
4. If asked for a contributor guide or runbook, write `docs/CONTRIB.md` or `docs/RUNBOOK.md`. Leave a section marked "not known" rather than inventing a deploy process.
5. Flag docs that mention files, commands or settings that no longer exist.
6. Show the diff.
