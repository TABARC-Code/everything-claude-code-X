# Sound Department

By TABARC-Code.

Sound usually turns up last, with forty downloaded clips and no idea what licence any of them is under. This puts a whole department on the job early: someone to ask what you're actually making, someone to go and look things up, a composer, and a maestro to stop them all talking at once.

## The people

| Skill | Job |
|---|---|
| `game-audio-maestro` | runs the show, decides, checks |
| `sound-interview` | questions you, or your agent |
| `sound-scout` | finds assets, facts, licences |
| `free-resources` | the tracker |
| `composer` | writes it, renders WAV, MIDI, stems |
| `accessible-sound` | ringtones and alerts for particular people |

They share one file in your project, `sound/brief.json`, and send problems back as well as forward.

## Claude Code

```
/plugin marketplace add TABARC-Code/everything-claude-code-X
/plugin install sound-department@tabarc-workbench
```

Commands, each prefixed `sound-department:`: `start`, `interview`, `interview-agent`, `brief`, `goal`, `scout`, `compose`, `alerts`, `check`. Three subagents too: interviewer, researcher, composer.

## Claude (app or web)

```
python3 scripts/build_skill.py
```

Upload `dist/sound-department.skill` in your skills settings. No commands there; just ask.

## Needs

Python 3. ffmpeg only for measuring files.

## What it can't do

It can't hear. The renderer is a synth, not an orchestra. The `brief.py` "yes" check is a guard against sloppiness, not against someone lying to it. And I've tested the scripts, not how well the skills behave under a stroppy user. That's next, and it's yours to break.
