# Fixes

TABARC-Code

## Hooks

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

## Skills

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

## Config and commands

- GitHub and Railway servers moved off deprecated packages.
- Context7 pointed at a package that didn't exist. Fixed.
- Server packages pinned to set versions.
- Every command has a description.
- Removed a Playwright setting that doesn't exist.
- Code blocks labelled for what they are.

## Other

- `/orchestrate bugfix` uses the planner.
- Dropped the company setup guide, example app, old plugin list and sample session logs.
