---
name: accessible-sound
description: Use when making ringtones, alarms, notifications, earcons or any sound that someone with hearing, sensory, memory, sight or learning needs must notice, tell apart or cope with.
---

# Accessible Sound

A ringtone is easy. A ringtone that one particular person can hear, recognise and bear is not.

## Ask first

Ask the person, or someone who knows them. Do not guess from a diagnosis: two people with the same one can want opposite things.

1. What do they miss now, and what startles or upsets them?
2. What must they tell apart, and how many sounds can they hold? Fewer is better.
3. Hearing aid or implant? Headphones? Which room, how noisy?
4. Can they feel vibration, see a flash?
5. Who can change it later, and how?

## Make and test

`scripts/alerts.py` in this skill's folder writes a family of alerts that differ by rhythm and contour, with a matching vibration pattern and a cue sheet.

```bash
python3 scripts/alerts.py out/alerts --profile gentle
```

| Profile | For trying when | Shape |
|---|---|---|
| `standard` | no known need | sine, short attack |
| `gentle` | sudden sounds distress | slow onset, quieter, lower |
| `low` | high pitches get missed | square wave on 520 Hz |

These are four alert levels (`info`, `reminder`, `urgent`, `danger`), each with its own cue sheet per profile, so profiles can sit side by side. They are not a sound for every game event: map events to levels, or give event sounds to `composer`.

These are starting points. Play them to the person, in their room, on their device. Change what they tell you to change. For bespoke tunes, hand the need to `composer`.

## Rules

- Never sound alone: pair with vibration, light or text.
- Difference by rhythm first, pitch second.
- Always let them stop it, turn it down and change it.
- Familiar beats clever, above all where memory is affected.
- **Not a life-safety device.** Smoke, medical and emergency alarms need certified equipment. Say so plainly.

Platform rules and the evidence behind the profiles are in `references/platforms-and-evidence.md`.

## How this skill connects

1. **Think**: who is this person, and what goes wrong if they miss it?
2. **Do**: ask, make a small set, add the non-sound twin
3. **Check**: they tell them apart with eyes shut, and nothing upsets them

**Takes from:** `sound-interview`, `game-audio-maestro`, `composer`
**Gives to:** `composer`, `game-audio-maestro`

It runs both ways. What the person rejects goes back to the composer with their reason.

This skill is never finished:

- **Keep (+):** what worked for them, kept in their project, not in this skill.
- **Change (-):** a missed or upsetting sound. Fix it, and add a general rule here with no personal details.
