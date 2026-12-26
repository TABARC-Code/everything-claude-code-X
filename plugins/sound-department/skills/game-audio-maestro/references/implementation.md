# Implementation starters

## Web (Web Audio)

Browsers expect the context to be created or resumed from a user gesture. This picker stops immediate repeats, varies pitch and honours a cooldown.

```js
function makeCue(ctx, buffers, {cooldown = 0, pitch = 0.05, bus = ctx.destination} = {}) {
  let last = -1, readyAt = 0;
  return function play() {
    if (!buffers.length || ctx.currentTime < readyAt) return null;
    let i = Math.floor(Math.random() * buffers.length);
    if (buffers.length > 1 && i === last) i = (i + 1) % buffers.length;
    last = i;
    readyAt = ctx.currentTime + cooldown;
    const src = ctx.createBufferSource();
    src.buffer = buffers[i];
    src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitch;
    src.connect(bus);
    src.start();
    return i;
  };
}
// start audio from the first click
addEventListener("pointerdown", () => ctx.resume(), {once: true});
```

Vertical layering: start every stem at the same `ctx` time, loop all, and fade each stem's gain with `linearRampToValueAtTime`. Never restart one stem alone.

## Godot 4

- `AudioStreamRandomizer`: pooled variations, pitch and volume offsets, no-repeat mode.
- `AudioStreamSynchronized`: stems in step, for layering.
- `AudioStreamInteractive`: clips and a transition table, for resequencing.

All three appear in the 4.3 class reference; check the project's version.

## Any engine

Game code raises events (`player_hurt`); one audio module maps events to cues. Swapping a file then touches no game logic.
