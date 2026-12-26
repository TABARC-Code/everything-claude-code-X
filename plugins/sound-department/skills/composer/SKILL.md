---
name: composer
description: Use when a project needs original music, themes, stingers, loops, adaptive stems or synthesised effects written or developed, or when an existing motif needs variations that stay recognisably itself.
---

# Composer

Write the music. `scripts/compose.py` in this skill's folder turns a text score into WAV, MIDI and stems, so what you write can be played.

## Order of work

1. Read `sound/brief.json`: style, feeling, loop, states. Missing something that would change the music? Send it back to `sound-interview`. No owner to ask: record your guess as a guess, write a cheap draft, and label it provisional.
2. Pick tempo, key, mode, instruments and where the silence goes. `references/styles.md` has starting points by game and app type.
3. Write a motif of 3 to 6 notes. Say why it fits.
4. Develop it, do not replace it. `references/theory.md` has the moves.
5. Render, then run the checks.
6. Offer two versions when the choice defines identity. The owner picks by ear.

## Scores

```json
{"tempo": 96, "key": "D dorian", "loop": true, "tracks": [
  {"name": "lead", "voice": "triangle", "volume": 0.6, "notes": "D4:1 F4:0.5 G4:0.5 A4:2"},
  {"name": "pad", "voice": "sine", "volume": 0.3, "attack": 0.2, "release": 0.3, "notes": "D3+A3:4"},
  {"name": "beat", "voice": "drum", "volume": 0.5, "notes": "kick:1 hat:1 snare:1 hat:1"}
]}
```

One-shots ring out for `tail` seconds (default 1); loops have none.

`C4:1` is a note and its length in beats. `R` rests. `+` stacks a chord. Voices: `sine`, `triangle`, `square`, `saw`, `drum` (`kick`, `snare`, `hat`).

```bash
python3 <this skill folder>/scripts/compose.py <project>/sound/scores/theme.json <project>/sound/out/theme_loop --stems
```

Put `loop` in the file name of anything that loops, or `audio_check.py` will not test its join.

## What this is and is not

The renderer makes clean synth sketches. They prove timing, harmony and structure. They are not an orchestra. For finished sound, hand the MIDI to a person or a tool with real instruments, and say so. You cannot hear the result: measure it and ask the owner to listen.

Write original material. Do not reproduce a known melody.

## How this skill connects

1. **Think**: what should the player feel, and what carries it?
2. **Do**: motif, development, stems, render
3. **Check**: key warnings, loop length, and the owner's ears

**Takes from:** `game-audio-maestro`, `accessible-sound`
**Gives to:** `game-audio-maestro`, `accessible-sound`

It runs both ways. If a brief cannot be met musically, say why and send it back.

This skill is never finished:

- **Keep (+):** a device the owner kept. Note the style it suited.
- **Change (-):** a rejected sketch. Record what was wrong in the owner's words.
