# Fixes

TABARC-Code

## Second pass (1.1.0)

- `/learn` saved skills where nothing reads them. It now writes a folder per skill. Old files in `~/.claude/skills/learned/` need moving.
- `/checkpoint` stashed your work away. Now it snapshots without touching it.
- Our own write hook blocked the reports our own commands write.
- `/test-coverage` dropped `--coverage`. Two commands pointed at `/build-and-fix`, which doesn't exist.
- `/setup-pm` only worked from inside this repo.
- Security reviewer's secret search matched nothing, and two tool names pulled unrelated npm packages.
- Status line errored whenever there was nothing to count.
- A crashing test file counted as a pass.
- `bun.lock`, `yarn run dev`, `bun dev`, `.mjs` and `.cjs` were missed.
- Skill examples: stale responses, swallowed errors, unsafe inserts, duplicates that never collapsed, internals shown to visitors.
- Someone else's trading platform removed from most agents and commands.
- New: `/debug`, two skills, CI.

## First pass

### Hooks

- Most never fired. Matchers fixed.
- "Blocked" now actually blocks.
- Prettier formats your file, not one called `+p+`.
- Type errors no longer slip through Vite-style tsconfig files.
- Prettier failures are shown.
- `npm run dev` inside a commit message doesn't block the commit.
- `console.log` warning only repeats when the list changes.
- Session notes save branch and changed files, per project.
- `/learn` nudge turns up.
- Old shell scripts gone.

### Skills

- Data hook no longer fetches for ever.
- Database transaction works, and errors aren't swallowed.
- Search puts the best match first.
- Permission wrapper wraps a handler.
- Retention and funnel queries give the right numbers.
- Inserts are safe from SQL injection.
- Wallet check uses a function that exists.
- Security policy no longer allows any inline script.
- Jest coverage setting spelt right.
- A failed build can't hide behind `tail`.
- Each skill says when to use it and how it links to the others.

### Config and commands

- GitHub and Railway servers moved off deprecated packages.
- Context7 pointed at a package that didn't exist. Fixed.
- Server packages pinned to set versions.
- Every command has a description.
- Removed a Playwright setting that doesn't exist.
- Code blocks labelled for what they are.

### Other

- `/orchestrate bugfix` uses the planner.
- Dropped the company setup guide, example app, old plugin list and sample session logs.
