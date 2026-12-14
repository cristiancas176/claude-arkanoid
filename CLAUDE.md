# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

An Arkanoid/Breakout game at the pre-code stage: the repo holds only assets and spec-workflow skills. There is no entry point, package manifest, build, linter or test suite, and the directory is not a git repository. Update this file once any of these exist.

## Spec-driven workflow

Large features are specified before they are coded:

1. `/spec <description>` asks clarifying questions and writes `specs/NN-slug.md` in `Draft` state (plus `specs/.spec-config.yml` on first use). It writes no code.
2. The user, not the agent, changes the state to `Approved`.
3. `/spec-impl NN-slug` implements it step by step, pausing for diff review. It refuses any non-approved spec.

`/spec-impl` creates a `spec-NN-slug` branch, so it needs `git init` first.

Both skills live in `.agents/skills/` and are symlinked into `.claude/skills/`. They are installed from `Klerith/fernando-skills` and pinned by hash in `skills-lock.json`, so local edits diverge from the lock.

## Assets

Everything usable is under `assets/assets/`. `assets/__MACOSX/` and `.DS_Store` files are unzip debris.

`assets/assets/spritesheet.js` is the provided rendering layer, and it implies a vanilla JS + canvas game using plain browser globals (no ES modules):

- `loadSpritesheet(cb)` must complete before `drawSprite` / `drawFrame`, which silently draw nothing until then.
- `drawSprite` takes `'paddle'`, `'ball'` or `'block_<color>'`.
- `EXPLOSION_FRAMES[color]` and `EXPLOSION_DURATION` drive block-break animations. `gray` reuses the `red` frames.
- The image path is hardcoded as `assets/spritesheet-breakout.png`, relative to the HTML page. It does not match the current layout for a page at the repo root, so either move the files up out of `assets/assets/` or change the path.

Sounds are in `assets/assets/sounds/`: `ball-bounce.mp3` and `break-sound.mp3`.
