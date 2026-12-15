# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

A Breakout-style game ("Rompemuros") in vanilla JS + canvas, using plain browser globals (no ES modules). It has no package manifest, build, linter or test suite. To run it, open `index.html` in a browser. Update this file once any of these exist.

- `index.html` loads `assets/spritesheet.js`, then `game.js`, onto an 800×600 canvas.
- `game.js` holds the whole game: levels, state, input, collisions, sound and drawing. The game runs on one `requestAnimationFrame` loop that calls `update(dt)` and then `draw()`.
- `styles.css` styles the page.

The behavior is specified in `specs/`. Read the relevant spec before changing a feature.

## Spec-driven workflow

Large features are specified before they are coded:

1. `/spec <description>` asks clarifying questions and writes `specs/NN-slug.md` in `Draft` state (plus `specs/.spec-config.yml` on first use). It writes no code.
2. The user, not the agent, changes the state to `Approved`.
3. `/spec-impl NN-slug` implements it step by step on a `spec-NN-slug` branch, pausing for diff review. It refuses any non-approved spec.

Both skills live in `.agents/skills/` and are symlinked into `.claude/skills/`. They are installed from `Klerith/fernando-skills` and pinned by hash in `skills-lock.json`, so local edits diverge from the lock.

## Assets

Assets are under `assets/`.

`assets/spritesheet.js` is the provided rendering layer:

- `loadSpritesheet(cb)` must complete before `drawSprite` / `drawFrame`, which silently draw nothing until then.
- `drawSprite` takes `'paddle'`, `'ball'` or `'block_<color>'`.
- `EXPLOSION_FRAMES[color]` and `EXPLOSION_DURATION` drive block-break animations. `gray` reuses the `red` frames.
- The image path is hardcoded as `assets/spritesheet-breakout.png`, relative to the HTML page.

Sounds:

- `assets/sounds/` holds `ball-bounce.mp3` and `break-sound.mp3`.
- The victory and defeat melodies are generated in `game.js` with the Web Audio API. There are no audio files for them.
