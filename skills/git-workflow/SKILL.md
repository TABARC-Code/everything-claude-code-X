---
name: git-workflow
description: Use when committing, branching, resolving conflicts, writing a pull request or undoing something in git.
---

# Git Workflow

Git history is a letter to whoever debugs this later. Often you.

## Ask first

Commit, push and open pull requests only when the user asks. Check which remote and branch before pushing, and whether the repository is public. Publishing is hard to take back.

## Before a commit

```bash
git status --porcelain
git diff --staged
```

Stage by name, not `git add .`. Keep out secrets, `.env` files, logs, chat exports, build output and anything you didn't mean to change.

## Message

```
fix: stop retries charging twice

The client retried on timeout without an idempotency key.
```

`feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`. Say why; the diff already says what. One idea per commit.

## Conflicts

Read both sides and the commits behind them (`git log --merge -p`). Keep both intentions, run the tests, and never resolve by picking one side wholesale without looking.

## Undoing

| Want | Command | Loses work? |
|------|---------|-------------|
| unstage | `git restore --staged <file>` | no |
| undo a shared commit | `git revert <sha>` | no |
| undo the last local commit, keep changes | `git reset --soft HEAD~1` | no |
| find something that vanished | `git reflog` | no |
| throw away edits | `git restore <file>` | **yes** |
| reset hard, clean, force push | | **yes, ask first** |

A secret that reached a remote is public. Rotate it; rewriting history is tidying up, not a fix.

## Pull request

Read `git diff <base>...HEAD` first. Say what changed, why, how you tested it and what you didn't. Small ones get read.

## How this skill connects

1. **Think**: what belongs in this change, and who will see it?
2. **Do**: stage by name and write the why
3. **Check**: read the staged diff as the reviewer would

**Takes from:** `verification-loop`
**Gives to:** `continuous-learning`

It runs both ways. If a later skill finds a problem, take it back to the one that should have caught it.

This skill is never finished:

- **Keep (+):** when something here saved you, note why and make it easier to find.
- **Change (-):** when it misled you or got skipped, fix it, and add a check to `tests/skills/skills.test.js` so it stays fixed.
