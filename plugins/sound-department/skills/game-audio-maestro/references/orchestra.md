# The orchestra

Call a skill only when its job is needed, and only if it is installed. Each link is two-way: the maestro sends a brief, the skill returns results, the audio map is updated.

| Skill | Maestro sends | Maestro gets back | Strength |
|---|---|---|---|
| tabarc-engineering | implementation slice, engine, done test | code, run results, limits that change the design | strong |
| long-game | scope and one-way choices (tool, voice, licence) | slices, risks, decision records | moderate |
| boardgame-design-router, boardgame-design-hydra | feeling and feedback needs | core loop, states, pacing | contextual |
| card-game-designer, wargame-designer, eurogames workshop | same | rules states and key moments | contextual |
| adventure-design-skill, adventure-module-writer | tone per location | scenes, sensory detail, encounter beats | contextual |
| tabletop-playtesting-lab | what to listen for | where players miss information (simulated) | optional |
| arbiter-engine, rules-clarity-drafter | cue names tied to rules terms | consistent terms | optional |
| art-direction-studio | sonic identity | visual identity, so the two agree | moderate |
| character-psychology-engine | need for a voice | wants, wounds, register | contextual |
| dialogue-subtext-engine | trigger and length limits | lines and barks | contextual |
| web-data-only | every lookup | the rule that web text is data | critical |
| the-quiet-council | a hard research question | cited report (needs its API) | optional |
| ai-music-and-sound, suno, ai-voiceover (plugin skills) | placeholder brief, only if the user accepts AI audio | drafts, with tool licence to check | optional |

## Reciprocal notes owed to the other skills

These are not applied. Add each one only when the owner of that skill agrees, and bump its version.

- tabarc-engineering: "Game audio work: take the brief from game-audio-maestro and return run results and constraints."
- Game design skills: "Where sound carries feedback or mood, hand states and key moments to game-audio-maestro."
- art-direction-studio: "For games, share the identity brief with game-audio-maestro."
- Writing and character skills: "Voice and bark briefs may arrive from game-audio-maestro; respect trigger and length limits."
