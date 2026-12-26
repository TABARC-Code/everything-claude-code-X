# The disciplines

An audio director sets the sonic identity, supervises music, dialogue and effects, and guides implementation. Sound designers make assets; implementers wire them to events and states; composers, voice directors and editors cover the rest.

## Sound effects and Foley
- Three parts of a hit: transient (click), body (weight), tail (space). Fix the weak one.
- Repeated sounds need variations: several takes, random pick without immediate repeats, small pitch and volume changes.
- Give each important object or event its own recognisable shape.
- Keep reverb in the engine, not baked into the file, where the engine can do it.

## UI sounds
Short, quiet, consistent family. Confirm rises, refuse falls, unless the game has a reason to break that.

## Ambience
A bed (constant), details (random one-shots) and positional emitters. Change the bed with place, time, weather and danger. Loops must be long enough not to be noticed.

## Music and tunes
- Decide motif, tempo, key, instrumentation and where silence goes.
- **Vertical layering:** add or remove stems over one timeline, for rising intensity.
- **Horizontal resequencing:** switch or reorder sections, for a change of scene. Cut on beats or bars.
- **Stingers:** short phrases for events. Write them to sit in the current key.
- Composer brief: state, feeling, references, tempo range, length, loop points, stems, stingers, formats, rights.

## Voice and vocalisations
- Kinds: narration, dialogue, barks (short reactive lines), efforts (jump, hit, death), breaths, crowd, creature.
- Script columns: line ID, speaker, trigger, text, emotion, intensity, context, variants.
- Barks need several variants, a cooldown and a priority, or players will hate the shopkeeper by Tuesday.
- Direct with situation and intent ("you've just been hit and you're hiding"), not adjectives.
- A real person's voice needs their specific written consent, especially for any synthetic copy. The 2025 SAG-AFTRA Interactive Media Agreement requires consent and disclosure for digital replicas on work it covers. Check what applies to the project.

## Implementation
- Events and states drive sound; game code should not know file names.
- Buses: master, music, effects, ambience, voice, UI. Duck music under voice.
- Set voice limits and priorities so footsteps never cut off a warning.
- Godot's documentation suggests WAV for short, repeated effects and Ogg Vorbis for music, speech and long sounds. Check the engine in use.
- Web games: browsers hold audio until the player interacts. Plan the first click.
- Middleware (FMOD, Wwise) earns its keep when states and variations outgrow the engine. Read their current licence pages before choosing; thresholds change.
- Procedural and synthesised audio suits engines, wind, UI and retro styles.

## Mix and loudness
Targets differ by platform, so look up the current one. Figures often cited from Sony's ASWG-R001 are about -24 LKFS for home consoles and -18 for portable, with true peak at -1 dBTP. Meta suggests -16 LUFS for Quest. Measure the whole game over real play, not one file.

## Accessibility
Separate volume controls, subtitles with speaker names, captions for important cues, a visual or haptic twin for anything essential, and a mono option.

## Tabletop projects
Audio may mean a companion app, scenario ambience, read-aloud narration, a teaching video or a crowdfunding trailer. Ask before assuming there is any.
