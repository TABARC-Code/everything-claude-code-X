# TABARC Workbench

By TABARC-Code.

I inherited a pile of hooks that looked terribly busy and did next to nothing. Lovely matchers that never matched. A "BLOCKED" message that blocked precisely nobody. So I rebuilt them.

This is the result: hooks, commands, rules and skills for day-to-day coding.

## What you get

Edit a JavaScript or TypeScript file and it's formatted, type checked and searched for stray `console.log`, in that order. Start a dev server outside tmux and you're stopped before the logs vanish. Try to sprinkle `NOTES_final_v2.md` around a project and, well, no.

It also keeps a short note per project (branch and changed files, nothing else), suggests `/compact` when a session drags on, and nudges you towards `/learn` once you've done enough to have learnt something. Notes older than a month are cleared out.

## Install

```
/plugin marketplace add TABARC-Code/everything-claude-code-X
/plugin install tabarc-workbench@tabarc-workbench
```

You'll need Node. Prettier and TypeScript are used only if your project already has them; I won't download anything behind your back.

One warning, and I mean it: the edit checks run the project's own tools. Don't switch this on for code you don't trust.

## Commands

`/plan`, `/tdd`, `/debug`, `/code-review`, `/build-fix`, `/verify`, `/learn`, `/checkpoint`, `/e2e`, `/eval`, `/orchestrate`, `/refactor-clean`, `/test-coverage`, `/update-codemaps`, `/update-docs`, `/setup-pm`

## Skills

Twelve of them, each with a short think, do, check sequence. They link both ways, so a fault found late goes back to whoever should have caught it.

## Agents

Nine: planner, architect, tdd-guide, code-reviewer, security-reviewer, build-error-resolver, e2e-runner, refactor-cleaner and doc-updater.

## Checkpoints

`/checkpoint create before-the-big-idea` snapshots your files into a git ref. Nothing is stashed, staged or committed on your branch, so you can do it mid-mess.

## Rules

Copy what you want from `rules/` by hand. Read them first; they're opinions, not physics.

## Tests

```
node tests/run-all.js
```

## Licence

MIT. Built on work by Affaan Mustafa, rebuilt and maintained by me. See `LICENSE`.
