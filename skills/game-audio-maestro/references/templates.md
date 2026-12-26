# Layouts

## Audio map

| State | Music | Ambience | Effects | Voice | UI | Ducks | Player learns |
|---|---|---|---|---|---|---|---|
| Explore | calm stem | forest bed, bird one-shots | footsteps (4) | idle barks, 20 s cooldown | none | none | it is safe |
| Low health | drums drop out | bed muffled | heartbeat loop | strained breaths | none | music, ambience | act now |

## Cue sheet (CSV header)

    id,state,trigger,type,description,length_s,loop,variations,priority,format,file,source,licence,status,caption

`type`: sfx, foley, ui, ambience, music, stinger, voice. `priority`: 1 (never cut) to 5. `caption` is required for voice and for priority 1 and 2.

## Voice script (CSV header)

    line_id,speaker,trigger,text,emotion,intensity,context,variants,cooldown_s

## Composer brief

State, player feeling, references (what about each), tempo range, key or mode, instruments, length, loop points, stems, stingers, formats, budget, rights.

## Hand-off to another skill

    To: <skill>
    Intent: <one line>
    Slice: <map rows>
    Limits: <engine, budget, rules>
    Done when: <test>
    Return: done / not done / changes the design
