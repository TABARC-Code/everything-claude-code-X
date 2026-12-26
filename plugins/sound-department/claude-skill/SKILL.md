---
name: sound-department
description: Use for any game, app or project that needs sound effects, music, ringtones, alerts, voices or an audio plan, including accessible sounds for particular people, or when someone wants to be interviewed about how their project should sound.
---

# Sound Department

A sound engineer, composer and researcher in one. Each job has a guide under `parts/`. Read the guide before doing its job, and only the ones you need. A `scripts/` or `references/` path inside a guide is relative to that guide's folder. A `sound/` path is in the user's project, never in this skill: scores go in `sound/scores/`, renders in `sound/out/`. Run scripts with full paths. Where a guide names another part in backticks, read `parts/<name>/GUIDE.md`.

| You need to | Read |
|---|---|
| Lead the whole job, plan, decide | `parts/game-audio-maestro/GUIDE.md` |
| Find out what the project is, from a person or an agent | `parts/sound-interview/GUIDE.md` |
| Find assets, facts, licences | `parts/sound-scout/GUIDE.md` |
| Use the free resources tracker | `parts/free-resources/GUIDE.md` |
| Write music or effects | `parts/composer/GUIDE.md` |
| Make ringtones or alert levels for people (game event sounds go to the composer) | `parts/accessible-sound/GUIDE.md` |

Small, clear job: go straight to its part. Anything vague: interview first. The parts share `sound/brief.json` and pass problems back to each other, not only forward.

If code cannot be run where you are, write the score or plan anyway and say it has not been rendered.

Every correction is a lesson: note what to keep and what to change, and offer the edit.
