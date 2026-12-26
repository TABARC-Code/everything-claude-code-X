# Game Audio Maestro

By TABARC-Code.

Most games get their sound last. Somebody grabs forty free effects the night before release, drops one looping track under everything and calls it atmosphere. I've heard it. So have you.

This skill puts an audio director in the room early. It's also a game designer, because you can't score a moment you don't understand.

## What it does

It reads what you've got, then asks you things, one at a time, with a guess attached so you can just say "no, more like this". Once you agree what the game is after, it maps every game state against every layer of sound and tells you what's essential, what's worth it and what's showing off.

Then it conducts. Code goes to the engineering skill, mechanics to the design skills, barks to the dialogue one. It doesn't try to be all of them.

## Install

Add the `.skill` file in your skills settings, or copy the folder into your skills directory.

## Use

- "What would make this game better?"
- "I need sounds for a card game app."
- "Write me the barks for a grumpy blacksmith."
- "Plan adaptive music for exploration and combat."

## The measuring script

    python3 scripts/audio_check.py path/to/audio

Needs ffmpeg. It reports length, sample rate, channels, loudness, true peak, late starts and loops that may click. It won't tell you whether the sound is any good. That's still your ears' job.

## Noise, today

No sounds yet? Make some:

    python3 scripts/make_placeholders.py placeholders/

They're beeps and thumps, not art. They do tell you where the timing's wrong, which is the point.

Keep a cue sheet and check it:

    python3 scripts/cue_check.py cues.csv audio/

## Layout

- `SKILL.md`: character and working loop
- the questions now live in the `sound-interview` skill
- `references/disciplines.md`: the craft
- `references/orchestra.md`: which skills it calls and why
- `references/lessons.md`: what it's learnt to do and stop doing
- `references/sources.md`: where the facts came from
- `references/recipes.md`: how to build sounds, tunes and grunts
- `references/templates.md`: audio map, cue sheet, briefs
- `references/implementation.md`: Web Audio and Godot starters
- `references/free-sources.md`: free libraries and their catches
- `references/evals.md`: prompts to test it with
