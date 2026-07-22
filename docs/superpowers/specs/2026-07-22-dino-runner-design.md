# Dino Runner — Design Spec

Date: 2026-07-22
Status: Approved for planning

## 1. Overview

A browser-based clone of the Chrome offline "Dino Runner" game: a T-Rex
running endlessly, jumping/ducking to avoid cacti and pterodactyls, with
increasing speed, scoring, sound effects, a day/night cycle, and a
Game Over/Restart flow. Built with plain HTML/CSS/JavaScript, no build
step, no external assets or libraries.

## 2. Goals / Non-Goals

**Goals**
- Feel and play like the original: same jump arc, same obstacle
  behavior, same score-driven day/night inversion, same pixel-art
  silhouette style (black/white, 1-bit look).
- Runs by opening `index.html` directly in a browser, or via any static
  file host — zero install, zero dependencies.
- Playable on desktop (keyboard) and mobile (touch).

**Non-Goals**
- No real "offline detection" gating (no need to actually lose network
  to play — the game is playable immediately from a waiting screen).
- No multiplayer, no leaderboard beyond local high score.
- No asset files (images/audio) — everything is drawn on canvas and
  synthesized via Web Audio API.

## 3. Tech Stack & File Structure

Plain HTML/CSS/JS, no build tool, no npm dependencies.

```
web/
├── index.html      # canvas element, overlay text, script/style includes
├── style.css       # centering, responsive scaling, font
└── game.js         # all game logic
```

- Canvas internal resolution fixed at **600×150px** (matches the
  original's aspect ratio). CSS scales the canvas element responsively
  (`max-width: 100%`, `height: auto`) so it fits mobile screens while
  preserving aspect ratio and pixel-art crispness
  (`image-rendering: pixelated` where applicable).
- All rendering is procedural via Canvas 2D API — rectangles/paths
  drawn in code, not sprite sheet images. This avoids needing any
  external asset files while keeping the 1-bit pixel-art look.

## 4. Code Organization (game.js)

Single file, organized as a set of small objects/classes, each with a
single responsibility. No module bundler needed — plain
`const`/`class` declarations in one script, instantiated and wired
together by a top-level `Game` controller.

- **`Dino`** — position, vertical velocity, current pose
  (`running` / `jumping` / `ducking`), running-leg animation frame
  timer, hitbox, `update(dt)`, `draw(ctx)`, `jump()`, `duck(bool)`.
- **`Obstacle`** (base) with two kinds:
  - **`Cactus`** — small/large variants, single or clustered (2-3),
    static horizontal hitbox.
  - **`Bird`** — 2-frame wing-flap animation, spawns at one of a few
    fixed heights (ground-level requiring a jump, or elevated
    requiring a duck).
- **`ObstacleSpawner`** — decides when to spawn the next obstacle
  based on a minimum gap computed from current speed (always leaves a
  reactable gap), picks cactus vs. bird (bird only after a score
  threshold is reached).
- **`Ground`** — horizontally-tiling scrolling ground line with small
  terrain bumps, wraps seamlessly.
- **`Cloud`** — decorative background clouds drifting slower than
  ground scroll speed, respawn off-screen right after exiting left.
- **`Sound`** — thin wrapper around Web Audio API `AudioContext`;
  exposes `playJump()`, `playScore()`, `playHit()`, each synthesizing
  a short beep via `OscillatorNode` + `GainNode` envelope. Lazily
  creates/resumes the `AudioContext` on first user input (required by
  browser autoplay policies).
- **`Game`** — top-level controller: owns the `requestAnimationFrame`
  loop, current game state (`waiting` / `running` / `gameover`), score,
  speed, day/night flag, input listeners, collision checks, and
  orchestrates all the above objects. Also reads/writes high score to
  `localStorage`.

Each unit exposes a small `update`/`draw` interface and holds its own
state, so e.g. tweaking bird flight heights or cactus cluster sizes
only touches `Bird`/`Cactus`, never `Game`.

## 5. Game States & Flow

State machine owned by `Game`:

- **`waiting`** — initial state on page load. Dino stands idle
  (still, no leg animation). Instruction text "Press any key / tap to
  start" shown. Ground/clouds static. Any keydown (Space/↑/↓) or tap
  transitions to `running` (and triggers the first action, e.g. a
  jump, if the input was jump).
- **`running`** — main loop active: ground/clouds scroll, obstacles
  spawn and move, score accrues, speed ramps, collision checked every
  frame. Player input drives the dino (jump/duck).
- **`gameover`** — triggered on collision. Loop stops advancing world
  state (obstacles/ground freeze in place), dino shows a "hit" pose,
  a Game Over glyph + restart icon (circular arrow) are drawn centered
  over the canvas, `playHit()` fires once, high score is persisted if
  beaten. Pressing Space/↑ or tapping the restart icon resets all
  entity state and score, returning to `running` immediately (skips
  `waiting` on restart, matching original behavior).

## 6. Physics

- **Jump**: fixed initial upward velocity + constant gravity every
  frame (`velocityY += GRAVITY * dt`, `y += velocityY * dt`), producing
  a fixed parabolic arc. No double-jump (jump input ignored unless
  dino is grounded). No variable jump height — holding the key longer
  has no extra effect.
- **Duck**: only available while grounded (running state); holding
  ↓/duck-button switches the dino to a lower, wider hitbox and duck
  sprite. Cannot duck mid-air; releasing ↓ returns to running pose if
  grounded.
- **Collision**: axis-aligned bounding box (AABB) check between dino's
  current hitbox (which changes with pose: running/jumping vs.
  ducking) and each active obstacle's hitbox, checked once per frame
  in `running` state. Hitboxes are inset a few pixels from the drawn
  sprite bounds (matching the original's slightly forgiving collision
  feel).

## 7. Obstacles

- **Cactus**: spawns at ground level; small or large variant, or a
  cluster of 2-3 small cacti spaced tightly together as one unit.
  Avoidable only by jumping.
- **Bird**: unlocked once score passes a fixed threshold (e.g. 300,
  tunable constant). Spawns at one of a few fixed Y-offsets from the
  ground — low (must jump) or high (must duck or pass under while
  running, depending on dino height) — 2-frame wing animation
  alternating on a timer.
- **Spawner rules**: next obstacle's horizontal gap from the previous
  one is randomized within a range whose minimum scales with current
  speed, guaranteeing enough reaction time regardless of how fast the
  game has become. Obstacle type chosen randomly (weighted toward
  cacti; birds only eligible after the score threshold).

## 8. Speed & Scoring

- **Speed**: starts at a base scroll speed; increases continuously and
  smoothly as a function of elapsed running time (e.g.
  `speed = min(MAX_SPEED, BASE_SPEED + elapsedSeconds * ACCEL))`,
  capped at a tuned maximum so the game never becomes unplayable.
- **Score**: increments continuously with elapsed running time (not
  per-obstacle), displayed top-right as a zero-padded integer.
  `playScore()` beep fires each time score crosses a multiple of 100.
- **High score**: persisted in `localStorage` under a single key;
  loaded on page load, shown as `HI ####` to the left of the current
  score once a nonzero high score exists (matching original layout).
  Updated whenever current score surpasses stored high score
  (checked continuously, not just at game over, so it feels live like
  the original).

## 9. Day/Night Cycle

- Every fixed score interval (~700 points, tunable constant), the game
  triggers a transition: over a short duration (a few hundred ms) the
  canvas flips between "day" palette (white background, black
  sprites) and "night" palette (black background, white/inverted
  sprites) — implemented as an instantaneous color-set swap held for
  the interval (no gradient interpolation), consistent with the
  original's abrupt invert.

## 10. Input

- **Desktop keyboard**: `Space` or `ArrowUp` = jump; `ArrowDown` =
  duck (held). Keys work identically in `waiting` (starts game),
  `running` (controls dino), and `gameover` (Space/↑ restarts).
- **Mobile touch**: tapping the canvas triggers jump (and starts/
  restarts the game, matching keyboard semantics); a dedicated
  on-screen duck control (press-and-hold button, or swipe-down
  gesture) triggers ducking. Touch and keyboard handlers both feed the
  same `Game` input methods (`onJumpPressed`, `onDuckChanged`) so
  there's one code path per action regardless of input source.

## 11. Sound

- Single shared `AudioContext`, created/resumed lazily on first input
  (satisfies autoplay-policy restrictions).
- Three effects, each a short synthesized tone (`OscillatorNode` →
  `GainNode` envelope → destination), no audio files:
  - **Jump**: short high-pitched blip.
  - **Score milestone**: short mid-pitched blip, fires on each
    100-point crossing.
  - **Hit/Game Over**: short low-pitched buzz, fires once on
    collision.

## 12. Rendering Details

- All visuals drawn procedurally each frame via Canvas 2D primitives
  (`fillRect`, `arc`, `beginPath`/`lineTo`) to produce a 1-bit
  pixel-art silhouette look — no external image assets.
- Ground drawn as a scrolling horizontal line with periodic small
  notches/bumps for texture, looped seamlessly by resetting scroll
  offset modulo tile width.
- Text (score, HI, waiting/game-over messages) drawn with
  `ctx.font` using a monospace/pixel-style web-safe fallback stack
  (no external font file dependency, so the game still renders
  correctly offline/without network).

## 13. Testing Approach

No automated test framework (plain JS, no build step) — verification
is manual, in-browser:
- Load `index.html` directly (file://) and via a simple static server;
  confirm identical behavior.
- Play through: waiting → start → jump/duck timing against several
  cacti and birds → collision → game over → restart, on both desktop
  keyboard and a mobile viewport (touch emulation in devtools).
- Verify score increments, 100-point beep, high score persists across
  a page reload, day/night flips at the expected score interval, and
  speed ramp feels smooth up to the cap.

## 14. Open Constants (tunable, defined at top of game.js)

`GRAVITY`, `JUMP_VELOCITY`, `BASE_SPEED`, `MAX_SPEED`, `SPEED_ACCEL`,
`BIRD_UNLOCK_SCORE`, `DAY_NIGHT_SCORE_INTERVAL`, canvas
`WIDTH`/`HEIGHT` (600×150) — collected in one place for easy tuning
without hunting through logic.
