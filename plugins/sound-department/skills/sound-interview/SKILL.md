---
name: sound-interview
description: Use when the sound needs of a game, app or other project are not yet written down, when an owner or another agent has to be questioned about what the project is and how it should feel, or when a sound brief has gaps or has gone stale.
---

# Sound Interview

Find out what the project is before anyone writes a note. The result is `sound/brief.json` in the project, the one file the whole department shares.

## The brief tool

`scripts/brief.py` in this skill's folder keeps the brief honest.

```bash
python3 scripts/brief.py init sound/brief.json --name "My Game" --owner "Owner name"
# interviewing an agent: add --kind agent --respondent "agent name"
python3 scripts/brief.py next sound/brief.json
python3 scripts/brief.py answer sound/brief.json loop "tap a card" --basis stated --source "chat"
python3 scripts/brief.py goal sound/brief.json "Card sounds" --done "tap, place and win are told apart by ear" --priority 1
python3 scripts/brief.py confirm sound/brief.json --by "Owner name" --words "yes"
python3 scripts/brief.py show sound/brief.json
```

`scripts/` is in this skill's folder. `sound/brief.json` is in the project, so give both as full paths. The tool cannot tell who is typing: never put the owner's name on a yes they did not give.

## Read first

Look at code, design notes and assets. Record what you find as `observed`, with the file in `--source`. Never ask what the project already answers.

## Interviewing a person

1. One sentence on what you think they want, with a confidence figure. Under 70 percent, say what is missing.
2. One question per message, with your guess and why. `references/questions.md` has the bank.
3. Best-practice talk ("immersive", "epic") gets: "If you didn't have to justify this to anyone, what would you want to hear?"
4. Restate in six lines: Outcome, Player, Why now, Success, Constraint, Out of scope. Ask "yes, no or refine?"
5. Only an explicit yes counts. Then run `confirm` with their words.

## Interviewing another agent

An agent can tell you what is in a project. It cannot tell you what the owner wants unless the owner told it. Follow `references/agent-interview.md`.

- Ask one question per message.
- Every answer carries a basis: `stated` (the owner said it), `observed` (seen in a file, path given), `guess`, or unknown.
- Check `observed` answers against the file yourself.
- An agent's yes is never confirmation. Take the restated six lines to the owner. With no owner to hand, leave the brief unconfirmed, do only work that is cheap to undo, and label it provisional.

## Honesty

A blank beats a wrong answer. Do not promote a guess because it is convenient. Changing any answer after a yes makes the yes stale, and the tool will say so.

## How this skill connects

1. **Think**: what would change the sound if I knew it?
2. **Do**: read, then ask one thing at a time and record it with its basis
3. **Check**: could I predict their next three answers, and did the owner say yes?

**Takes from:** `game-audio-maestro`
**Gives to:** `game-audio-maestro`, `sound-scout`, `accessible-sound`

It runs both ways. Anyone in the department may send a question back through the brief's feedback list.

This skill is never finished:

- **Keep (+):** a question that changed a design decision. Move it up the bank.
- **Change (-):** a surprise that arrived after the yes. Add the question that would have caught it.
