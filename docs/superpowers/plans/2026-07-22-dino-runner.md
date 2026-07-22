# Dino Runner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-playable clone of the Chrome offline Dino Runner (jump/duck, cactus/bird obstacles, speed ramp, scoring, day/night, sound, Game Over/Restart) as plain HTML/CSS/JS with no build step.

**Architecture:** Three static files (`index.html`, `style.css`, `game.js`). `game.js` holds small single-responsibility classes (`Sound`, `Ground`, `Cloud`, `Dino`, `Obstacle`/`Cactus`/`Bird`, `ObstacleSpawner`, `Game`) wired together by a `Game` controller running a `requestAnimationFrame` loop over a `waiting → running → gameover` state machine. All visuals are drawn procedurally on a 600×150 Canvas 2D context; no external images/audio/fonts.

**Tech Stack:** Vanilla JavaScript (ES2015 classes), Canvas 2D API, Web Audio API, `localStorage`. No npm, no bundler, no test framework (per spec §13, verification is manual in-browser).

**Reference spec:** `docs/superpowers/specs/2026-07-22-dino-runner-design.md`

---

## Task 1: Project Scaffold

**Files:**
- Create: `index.html`
- Create: `style.css`
- Create: `game.js`

- [ ] **Step 1: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Dino Runner</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div id="game-container">
  <canvas id="game" width="600" height="150"></canvas>
</div>
<script src="game.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create `style.css`**

```css
* {
  box-sizing: border-box;
}

html, body {
  height: 100%;
  margin: 0;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Courier New', Courier, monospace;
  overscroll-behavior: none;
}

#game-container {
  width: 100%;
  max-width: 600px;
  padding: 16px;
}

#game {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid #535353;
  image-rendering: pixelated;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}
```

- [ ] **Step 3: Create `game.js` with a placeholder comment**

```js
// Dino Runner game logic
```

- [ ] **Step 4: Verify in browser**

Open `index.html` directly (double-click or `open index.html`).
Expected: a white page with a bordered, empty 600×150 box centered on
screen, scaling down on a narrow window. No console errors in
devtools.

- [ ] **Step 5: Commit**

```bash
git add index.html style.css game.js
git commit -m "Scaffold Dino Runner project files"
```

---

## Task 2: Game Loop Skeleton, Constants, Class Stubs

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Replace `game.js` with the full skeleton**

```js
// ===== Constants =====
const WIDTH = 600;
const HEIGHT = 150;
const GROUND_Y = 130;

const GRAVITY = 1800;
const JUMP_VELOCITY = -500;

const BASE_SPEED = 200;
const MAX_SPEED = 550;
const SPEED_ACCEL_PER_SEC = 5;

const BIRD_UNLOCK_SCORE = 300;
const DAY_NIGHT_SCORE_INTERVAL = 700;
const SCORE_DISTANCE_DIVISOR = 13;

const HIGH_SCORE_KEY = 'dinoRunnerHighScore';

const STATE_WAITING = 'waiting';
const STATE_RUNNING = 'running';
const STATE_GAMEOVER = 'gameover';

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// ===== Sound =====
class Sound {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {}
  playJump() {}
  playScore() {}
  playHit() {}
}

// ===== Ground =====
class Ground {
  constructor() {}
  update(dt, speed) {}
  draw(ctx, isNight) {}
}

// ===== Cloud =====
class Cloud {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  update(dt, speed) {}
  draw(ctx, isNight) {}
  isOffscreen() { return false; }
}

// ===== Dino =====
class Dino {
  constructor() {}
  jump() { return false; }
  duck(isDucking) {}
  update(dt, isRunningState) {}
  draw(ctx, isNight) {}
  getHitbox() { return { x: 0, y: 0, width: 0, height: 0 }; }
  reset() {}
}

// ===== Obstacles =====
class Obstacle {
  constructor(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }
  update(dt, speed) {
    this.x -= speed * dt;
  }
  isOffscreen() {
    return this.x + this.width < 0;
  }
  getHitbox() {
    const inset = 2;
    return {
      x: this.x + inset,
      y: this.y + inset,
      width: this.width - inset * 2,
      height: this.height - inset * 2,
    };
  }
}

class ObstacleSpawner {
  constructor() {}
  update(dt, speed, score, obstacles) {}
  reset() {}
}

// ===== Game =====
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = STATE_WAITING;
    this.lastTimestamp = null;
    this.isNight = false;

    this.loop = this.loop.bind(this);
  }

  init() {
    requestAnimationFrame(this.loop);
  }

  loop(timestamp) {
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
    }
    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.draw();

    requestAnimationFrame(this.loop);
  }

  update(dt) {}

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = this.isNight ? '#000000' : '#ffffff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = this.isNight ? '#ffffff' : '#535353';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(WIDTH, GROUND_Y);
    ctx.stroke();
  }
}

// ===== Bootstrap =====
const canvasEl = document.getElementById('game');
const game = new Game(canvasEl);
game.init();
```

- [ ] **Step 2: Verify in browser**

Open `index.html`. Expected: white canvas with a single horizontal
gray line at y≈130 (the ground baseline), no console errors. This
confirms the `requestAnimationFrame` loop is running without
throwing (if it threw, the line would never appear after the first
frame, and devtools would show a red error).

- [ ] **Step 3: Commit**

```bash
git add game.js
git commit -m "Add game loop skeleton, constants, and class stubs"
```

---

## Task 3: Ground Rendering & Scroll

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Replace the `Ground` class stub**

Find:
```js
class Ground {
  constructor() {}
  update(dt, speed) {}
  draw(ctx, isNight) {}
}
```

Replace with:
```js
class Ground {
  constructor() {
    this.tileWidth = 40;
    this.offset = 0;
  }

  update(dt, speed) {
    this.offset -= speed * dt;
    if (this.offset <= -this.tileWidth) {
      this.offset += this.tileWidth;
    }
  }

  draw(ctx, isNight) {
    ctx.strokeStyle = isNight ? '#ffffff' : '#535353';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(WIDTH, GROUND_Y);
    ctx.stroke();

    for (let x = this.offset; x < WIDTH; x += this.tileWidth) {
      ctx.beginPath();
      ctx.moveTo(x + 6, GROUND_Y);
      ctx.lineTo(x + 10, GROUND_Y + 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 20, GROUND_Y);
      ctx.lineTo(x + 24, GROUND_Y - 2);
      ctx.stroke();
    }
  }
}
```

- [ ] **Step 2: Wire the ground into `Game`**

In the `Game` constructor, find:
```js
    this.lastTimestamp = null;
    this.isNight = false;
```
Replace with:
```js
    this.lastTimestamp = null;
    this.isNight = false;

    this.ground = new Ground();
    this.speed = BASE_SPEED;
```

In `Game.draw()`, find:
```js
    ctx.strokeStyle = this.isNight ? '#ffffff' : '#535353';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(WIDTH, GROUND_Y);
    ctx.stroke();
  }
```
Replace with:
```js
    this.ground.draw(ctx, this.isNight);
  }
```

In `Game.update(dt)`, find:
```js
  update(dt) {}
```
Replace with:
```js
  update(dt) {
    this.ground.update(dt, this.speed);
  }
```

- [ ] **Step 3: Verify in browser**

Reload `index.html`. Expected: the ground line now has small
periodic notches, and the whole line scrolls continuously to the
left, wrapping seamlessly (no visible jump/gap at the wrap point).

- [ ] **Step 4: Commit**

```bash
git add game.js
git commit -m "Implement scrolling ground"
```

---

## Task 4: Cloud Decorative Background

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Replace the `Cloud` class stub**

Find:
```js
class Cloud {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  update(dt, speed) {}
  draw(ctx, isNight) {}
  isOffscreen() { return false; }
}
```

Replace with:
```js
class Cloud {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 46;
  }

  update(dt, speed) {
    this.x -= speed * 0.2 * dt;
  }

  draw(ctx, isNight) {
    ctx.strokeStyle = isNight ? '#aaaaaa' : '#c0c0c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + this.width, this.y);
    ctx.moveTo(this.x + 8, this.y - 6);
    ctx.lineTo(this.x + 30, this.y - 6);
    ctx.stroke();
  }

  isOffscreen() {
    return this.x + this.width < 0;
  }
}
```

- [ ] **Step 2: Wire clouds into `Game`**

In the `Game` constructor, find:
```js
    this.ground = new Ground();
    this.speed = BASE_SPEED;
```
Replace with:
```js
    this.ground = new Ground();
    this.speed = BASE_SPEED;
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
```

In `Game.update(dt)`, find:
```js
  update(dt) {
    this.ground.update(dt, this.speed);
  }
```
Replace with:
```js
  update(dt) {
    this.ground.update(dt, this.speed);

    this.clouds.forEach((cloud) => cloud.update(dt, this.speed));
    this.clouds = this.clouds.filter((cloud) => !cloud.isOffscreen());
    if (this.clouds.length < 3) {
      this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
    }
  }
```

In `Game.draw()`, find:
```js
    this.ground.draw(ctx, this.isNight);
  }
```
Replace with:
```js
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
  }
```

- [ ] **Step 3: Verify in browser**

Reload `index.html`. Expected: three faint cloud shapes drift slowly
leftward (visibly slower than the ground), and a new cloud appears
from the right edge whenever one scrolls fully off the left edge.

- [ ] **Step 4: Commit**

```bash
git add game.js
git commit -m "Add drifting background clouds"
```

---

## Task 5: Dino Class (Rendering, Jump/Duck Physics)

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Replace the `Dino` class stub**

Find:
```js
class Dino {
  constructor() {}
  jump() { return false; }
  duck(isDucking) {}
  update(dt, isRunningState) {}
  draw(ctx, isNight) {}
  getHitbox() { return { x: 0, y: 0, width: 0, height: 0 }; }
  reset() {}
}
```

Replace with:
```js
class Dino {
  constructor() {
    this.x = 40;
    this.groundY = GROUND_Y;
    this.standWidth = 44;
    this.standHeight = 47;
    this.duckWidth = 59;
    this.duckHeight = 26;

    this.isJumping = false;
    this.isDucking = false;
    this.velocityY = 0;

    this.legFrame = 0;
    this.legTimer = 0;
    this.legFrameDuration = 0.1;

    this.y = this.groundY - this.standHeight;
  }

  get width() {
    return this.isDucking ? this.duckWidth : this.standWidth;
  }

  get height() {
    return this.isDucking ? this.duckHeight : this.standHeight;
  }

  jump() {
    if (this.isJumping) {
      return false;
    }
    this.isJumping = true;
    this.velocityY = JUMP_VELOCITY;
    return true;
  }

  duck(isDucking) {
    if (!this.isJumping) {
      this.isDucking = isDucking;
    }
  }

  update(dt, isRunningState) {
    if (this.isJumping) {
      this.velocityY += GRAVITY * dt;
      this.y += this.velocityY * dt;
      const groundLevelY = this.groundY - this.height;
      if (this.y >= groundLevelY) {
        this.y = groundLevelY;
        this.velocityY = 0;
        this.isJumping = false;
      }
    } else {
      this.y = this.groundY - this.height;
    }

    if (isRunningState && !this.isJumping) {
      this.legTimer += dt;
      if (this.legTimer >= this.legFrameDuration) {
        this.legTimer = 0;
        this.legFrame = this.legFrame === 0 ? 1 : 0;
      }
    }
  }

  draw(ctx, isNight) {
    ctx.fillStyle = isNight ? '#ffffff' : '#535353';
    const x = this.x;
    const y = this.y;
    const w = this.width;
    const h = this.height;

    ctx.fillRect(x, y, w, h - 8);

    if (this.isDucking) {
      ctx.fillRect(x + w - 14, y - 6, 12, 10);
    } else {
      ctx.fillRect(x + w - 16, y - 4, 16, 16);
      ctx.fillRect(x + w - 6, y, 6, 6);
    }

    if (this.isJumping) {
      ctx.fillRect(x + 6, y + h - 8, 6, 8);
      ctx.fillRect(x + w - 14, y + h - 8, 6, 8);
    } else if (this.legFrame === 0) {
      ctx.fillRect(x + 6, y + h - 8, 6, 8);
    } else {
      ctx.fillRect(x + w - 14, y + h - 8, 6, 8);
    }
  }

  getHitbox() {
    const inset = 4;
    return {
      x: this.x + inset,
      y: this.y + inset,
      width: this.width - inset * 2,
      height: this.height - inset * 2,
    };
  }

  reset() {
    this.isJumping = false;
    this.isDucking = false;
    this.velocityY = 0;
    this.legFrame = 0;
    this.legTimer = 0;
    this.y = this.groundY - this.standHeight;
  }
}
```

- [ ] **Step 2: Wire the dino into `Game`**

In the `Game` constructor, find:
```js
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
```
Replace with:
```js
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
    this.dino = new Dino();
```

In `Game.draw()`, find:
```js
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
  }
```
Replace with:
```js
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
    this.dino.draw(ctx, this.isNight);
  }
```

- [ ] **Step 3: Verify in browser**

Reload `index.html`. Expected: a blocky gray dino silhouette (body +
head + one leg) stands on the ground line near the left edge. It
does not move or animate yet (no start input wired until Task 6).

- [ ] **Step 4: Commit**

```bash
git add game.js
git commit -m "Add Dino class with jump/duck physics and rendering"
```

---

## Task 6: Waiting State & Keyboard Input

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Add input state and listeners to the `Game` constructor**

Find:
```js
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
    this.dino = new Dino();

    this.loop = this.loop.bind(this);
```
Replace with:
```js
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
    this.dino = new Dino();

    this.loop = this.loop.bind(this);
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
```

- [ ] **Step 2: Add input handler and state-transition methods to `Game`**

In `Game`, find:
```js
  update(dt) {
    this.ground.update(dt, this.speed);

    this.clouds.forEach((cloud) => cloud.update(dt, this.speed));
    this.clouds = this.clouds.filter((cloud) => !cloud.isOffscreen());
    if (this.clouds.length < 3) {
      this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
    }
  }
```
Replace with:
```js
  update(dt) {
    if (this.state === STATE_RUNNING) {
      this.ground.update(dt, this.speed);

      this.clouds.forEach((cloud) => cloud.update(dt, this.speed));
      this.clouds = this.clouds.filter((cloud) => !cloud.isOffscreen());
      if (this.clouds.length < 3) {
        this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
      }

      this.dino.update(dt, true);
    }
  }

  handleKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'ArrowDown') {
      this.dino.duck(true);
      return;
    }

    if (e.code !== 'Space' && e.code !== 'ArrowUp') {
      return;
    }

    if (this.state === STATE_WAITING) {
      this.start();
    } else if (this.state === STATE_RUNNING) {
      this.dino.jump();
    } else if (this.state === STATE_GAMEOVER) {
      this.restart();
    }
  }

  handleKeyUp(e) {
    if (e.code === 'ArrowDown') {
      this.dino.duck(false);
    }
  }

  start() {
    this.state = STATE_RUNNING;
  }

  restart() {
    this.dino.reset();
    this.state = STATE_RUNNING;
  }
```

- [ ] **Step 3: Draw the waiting-screen prompt**

In `Game.draw()`, find:
```js
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
    this.dino.draw(ctx, this.isNight);
  }
```
Replace with:
```js
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
    this.dino.draw(ctx, this.isNight);

    if (this.state === STATE_WAITING) {
      ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Press Space or Tap to Start', WIDTH / 2, 40);
      ctx.textAlign = 'left';
    }
  }
```

- [ ] **Step 4: Verify in browser**

Reload `index.html`. Expected: "Press Space or Tap to Start" text
appears; ground/clouds/dino remain static. Press `Space`: the text
disappears, ground and clouds start scrolling, and the dino's legs
begin alternating. Press `ArrowUp`/`Space` again: dino jumps along a
parabolic arc and lands back on the ground. Hold `ArrowDown` while
grounded: dino crouches into a lower, wider pose; release to stand
back up. Hold `ArrowDown` while mid-air: confirm the pose does *not*
change until landing.

- [ ] **Step 5: Commit**

```bash
git add game.js
git commit -m "Wire waiting state and keyboard input for start/jump/duck"
```

---

## Task 7: Cactus Obstacle & Spawner

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Add cactus variants and the `Cactus` class**

In `game.js`, find the `Obstacle` class closing brace:
```js
  getHitbox() {
    const inset = 2;
    return {
      x: this.x + inset,
      y: this.y + inset,
      width: this.width - inset * 2,
      height: this.height - inset * 2,
    };
  }
}
```
Immediately after it (before `class ObstacleSpawner`), insert:
```js

const CACTUS_VARIANTS = [
  { segments: 1, width: 17, height: 35 },
  { segments: 1, width: 25, height: 50 },
  { segments: 2, width: 36, height: 35 },
  { segments: 3, width: 55, height: 35 },
];

class Cactus extends Obstacle {
  constructor(variant) {
    const y = GROUND_Y - variant.height;
    super(WIDTH, y, variant.width, variant.height);
    this.segments = variant.segments;
  }

  draw(ctx, isNight) {
    ctx.fillStyle = isNight ? '#ffffff' : '#535353';
    const segWidth = this.width / this.segments;
    for (let i = 0; i < this.segments; i++) {
      const segX = this.x + i * segWidth;
      ctx.fillRect(segX + segWidth * 0.3, this.y, segWidth * 0.4, this.height);
      ctx.fillRect(segX, this.y + this.height * 0.3, segWidth * 0.3, this.height * 0.15);
    }
  }
}
```

- [ ] **Step 2: Replace the `ObstacleSpawner` stub**

Find:
```js
class ObstacleSpawner {
  constructor() {}
  update(dt, speed, score, obstacles) {}
  reset() {}
}
```
Replace with:
```js
class ObstacleSpawner {
  constructor() {
    this.distanceSinceLast = 0;
    this.nextGap = this.randomGap(BASE_SPEED);
  }

  randomGap(speed) {
    const minGap = Math.max(120, speed * 0.6);
    const maxGap = minGap + 150;
    return minGap + Math.random() * (maxGap - minGap);
  }

  update(dt, speed, score, obstacles) {
    this.distanceSinceLast += speed * dt;
    if (this.distanceSinceLast >= this.nextGap) {
      this.distanceSinceLast = 0;
      this.nextGap = this.randomGap(speed);
      obstacles.push(this.spawn(score));
    }
  }

  spawn(score) {
    const variant = CACTUS_VARIANTS[Math.floor(Math.random() * CACTUS_VARIANTS.length)];
    return new Cactus(variant);
  }

  reset() {
    this.distanceSinceLast = 0;
    this.nextGap = this.randomGap(BASE_SPEED);
  }
}
```

- [ ] **Step 3: Wire obstacles into `Game`**

In the `Game` constructor, find:
```js
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
    this.dino = new Dino();
```
Replace with:
```js
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
    this.dino = new Dino();
    this.obstacles = [];
    this.spawner = new ObstacleSpawner();
```

In `Game.update(dt)`, find:
```js
      if (this.clouds.length < 3) {
        this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
      }

      this.dino.update(dt, true);
```
Replace with:
```js
      if (this.clouds.length < 3) {
        this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
      }

      this.spawner.update(dt, this.speed, this.score || 0, this.obstacles);
      this.obstacles.forEach((obstacle) => obstacle.update(dt, this.speed));
      this.obstacles = this.obstacles.filter((obstacle) => !obstacle.isOffscreen());

      this.dino.update(dt, true);
```

In `Game.draw()`, find:
```js
    this.ground.draw(ctx, this.isNight);
    this.dino.draw(ctx, this.isNight);
```
Replace with:
```js
    this.ground.draw(ctx, this.isNight);
    this.obstacles.forEach((obstacle) => obstacle.draw(ctx, this.isNight));
    this.dino.draw(ctx, this.isNight);
```

Also update `restart()`. Find:
```js
  restart() {
    this.dino.reset();
    this.state = STATE_RUNNING;
  }
```
Replace with:
```js
  restart() {
    this.dino.reset();
    this.obstacles = [];
    this.spawner.reset();
    this.state = STATE_RUNNING;
  }
```

- [ ] **Step 4: Verify in browser**

Reload, press `Space` to start. Expected: cacti (single, and
occasionally 2-3 segment clusters) spawn from the right edge at
irregular but reasonable gaps and scroll left, currently passing
through the dino with no effect (collision comes in Task 8).

- [ ] **Step 5: Commit**

```bash
git add game.js
git commit -m "Add cactus obstacles and spawner"
```

---

## Task 8: Collision Detection & Game Over State

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Add the collision check to `Game.update`**

Find:
```js
      this.spawner.update(dt, this.speed, this.score || 0, this.obstacles);
      this.obstacles.forEach((obstacle) => obstacle.update(dt, this.speed));
      this.obstacles = this.obstacles.filter((obstacle) => !obstacle.isOffscreen());

      this.dino.update(dt, true);
```
Replace with:
```js
      this.spawner.update(dt, this.speed, this.score || 0, this.obstacles);
      this.obstacles.forEach((obstacle) => obstacle.update(dt, this.speed));
      this.obstacles = this.obstacles.filter((obstacle) => !obstacle.isOffscreen());

      const dinoBox = this.dino.getHitbox();
      for (const obstacle of this.obstacles) {
        if (rectsOverlap(dinoBox, obstacle.getHitbox())) {
          this.gameOver();
          break;
        }
      }

      this.dino.update(dt, true);
```

- [ ] **Step 2: Add `gameOver()` and the restart-icon drawer to `Game`**

Find:
```js
  restart() {
    this.dino.reset();
    this.obstacles = [];
    this.spawner.reset();
    this.state = STATE_RUNNING;
  }
```
Replace with:
```js
  restart() {
    this.dino.reset();
    this.obstacles = [];
    this.spawner.reset();
    this.state = STATE_RUNNING;
  }

  gameOver() {
    this.state = STATE_GAMEOVER;
  }

  drawRestartIcon(cx, cy) {
    const ctx = this.ctx;
    const r = 9;
    const color = this.isNight ? '#ffffff' : '#535353';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.5 * Math.PI, 2 * Math.PI + 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r - 3, cy - 2);
    ctx.lineTo(cx + r + 3, cy);
    ctx.lineTo(cx + r - 3, cy + 4);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
```

- [ ] **Step 3: Draw the Game Over screen**

In `Game.draw()`, find:
```js
    if (this.state === STATE_WAITING) {
      ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Press Space or Tap to Start', WIDTH / 2, 40);
      ctx.textAlign = 'left';
    }
  }
```
Replace with:
```js
    if (this.state === STATE_WAITING) {
      ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Press Space or Tap to Start', WIDTH / 2, 40);
      ctx.textAlign = 'left';
    }

    if (this.state === STATE_GAMEOVER) {
      ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', WIDTH / 2, 50);
      ctx.font = '11px monospace';
      ctx.fillText('Press Space to Restart', WIDTH / 2, 68);
      this.drawRestartIcon(WIDTH / 2, 85);
      ctx.textAlign = 'left';
    }
  }
```

- [ ] **Step 4: Verify in browser**

Reload, start the game, and let the dino run into a cactus without
jumping. Expected: ground/clouds/obstacles freeze exactly where they
were on impact (they do not keep scrolling), the dino freezes in
place, and "GAME OVER" + "Press Space to Restart" + a circular
restart-arrow icon appear centered. Press `Space`: game resets
(obstacles cleared, dino back at start pose) and immediately resumes
running (no waiting screen).

- [ ] **Step 5: Commit**

```bash
git add game.js
git commit -m "Add collision detection and Game Over/restart flow"
```

---

## Task 9: Score & Speed Ramp

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Add score/speed fields to the `Game` constructor**

Find:
```js
    this.obstacles = [];
    this.spawner = new ObstacleSpawner();
```
Replace with:
```js
    this.obstacles = [];
    this.spawner = new ObstacleSpawner();

    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
```

- [ ] **Step 2: Compute speed ramp and score each frame**

In `Game.update(dt)`, find:
```js
    if (this.state === STATE_RUNNING) {
      this.ground.update(dt, this.speed);
```
Replace with:
```js
    if (this.state === STATE_RUNNING) {
      this.elapsedRunning += dt;
      this.speed = Math.min(MAX_SPEED, BASE_SPEED + this.elapsedRunning * SPEED_ACCEL_PER_SEC);

      this.ground.update(dt, this.speed);
```

Then, still in `Game.update(dt)`, find:
```js
      const dinoBox = this.dino.getHitbox();
      for (const obstacle of this.obstacles) {
        if (rectsOverlap(dinoBox, obstacle.getHitbox())) {
          this.gameOver();
          break;
        }
      }

      this.dino.update(dt, true);
```
Replace with:
```js
      const dinoBox = this.dino.getHitbox();
      for (const obstacle of this.obstacles) {
        if (rectsOverlap(dinoBox, obstacle.getHitbox())) {
          this.gameOver();
          break;
        }
      }

      this.score += (this.speed * dt) / SCORE_DISTANCE_DIVISOR;
      const currentMilestone = Math.floor(this.score / 100);
      if (currentMilestone > this.lastScoreMilestone) {
        this.lastScoreMilestone = currentMilestone;
        this.sound.playScore();
      }

      this.dino.update(dt, true);
```

Note: `this.sound` does not exist yet — this line calls a method
that will be added in Task 13. To keep the game working before then,
add a temporary no-op guard now (it will be replaced by a real
`Sound` instance in Task 13):

Find:
```js
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
```
Replace with:
```js
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.sound = { playJump() {}, playScore() {}, playHit() {}, ensureContext() {} };
```

- [ ] **Step 3: Use the real score in the spawner call**

Find:
```js
      this.spawner.update(dt, this.speed, this.score || 0, this.obstacles);
```
Replace with:
```js
      this.spawner.update(dt, this.speed, this.score, this.obstacles);
```

- [ ] **Step 4: Draw the score**

In `Game.draw()`, find:
```js
    if (this.state === STATE_WAITING) {
```
Insert directly before it:
```js
    ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.floor(this.score)).padStart(5, '0'), WIDTH - 10, 20);
    ctx.textAlign = 'left';

    if (this.state === STATE_WAITING) {
```

- [ ] **Step 5: Reset score/speed on restart**

Find:
```js
  restart() {
    this.dino.reset();
    this.obstacles = [];
    this.spawner.reset();
    this.state = STATE_RUNNING;
  }
```
Replace with:
```js
  restart() {
    this.dino.reset();
    this.obstacles = [];
    this.spawner.reset();
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.speed = BASE_SPEED;
    this.state = STATE_RUNNING;
  }
```

- [ ] **Step 6: Verify in browser**

Reload, start the game. Expected: a zero-padded score counter in the
top-right climbs continuously while running, and freezes on Game
Over. To confirm the speed ramp without waiting a full minute,
temporarily change `SPEED_ACCEL_PER_SEC` to `50` in the constants
block, reload, and confirm obstacles visibly scroll faster after
~5-10 seconds and the game does not exceed a sane maximum speed.
Revert `SPEED_ACCEL_PER_SEC` back to `5` afterward.

- [ ] **Step 7: Commit**

```bash
git add game.js
git commit -m "Add score accumulation and time-based speed ramp"
```

---

## Task 10: High Score Persistence

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Load the stored high score in the `Game` constructor**

Find:
```js
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.sound = { playJump() {}, playScore() {}, playHit() {}, ensureContext() {} };
```
Replace with:
```js
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.sound = { playJump() {}, playScore() {}, playHit() {}, ensureContext() {} };
    this.highScore = this.loadHighScore();
```

- [ ] **Step 2: Add load/save methods**

Find:
```js
  gameOver() {
    this.state = STATE_GAMEOVER;
  }
```
Replace with:
```js
  gameOver() {
    this.state = STATE_GAMEOVER;
  }

  loadHighScore() {
    const stored = localStorage.getItem(HIGH_SCORE_KEY);
    return stored ? parseInt(stored, 10) : 0;
  }

  saveHighScore() {
    localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
  }
```

- [ ] **Step 3: Update the high score live during play**

In `Game.update(dt)`, find:
```js
      this.score += (this.speed * dt) / SCORE_DISTANCE_DIVISOR;
      const currentMilestone = Math.floor(this.score / 100);
      if (currentMilestone > this.lastScoreMilestone) {
        this.lastScoreMilestone = currentMilestone;
        this.sound.playScore();
      }

      this.dino.update(dt, true);
```
Replace with:
```js
      this.score += (this.speed * dt) / SCORE_DISTANCE_DIVISOR;
      const currentMilestone = Math.floor(this.score / 100);
      if (currentMilestone > this.lastScoreMilestone) {
        this.lastScoreMilestone = currentMilestone;
        this.sound.playScore();
      }

      if (Math.floor(this.score) > this.highScore) {
        this.highScore = Math.floor(this.score);
        this.saveHighScore();
      }

      this.dino.update(dt, true);
```

- [ ] **Step 4: Draw the HI label alongside the score**

In `Game.draw()`, find:
```js
    ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.floor(this.score)).padStart(5, '0'), WIDTH - 10, 20);
    ctx.textAlign = 'left';
```
Replace with:
```js
    ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.floor(this.score)).padStart(5, '0'), WIDTH - 10, 20);
    if (this.highScore > 0) {
      ctx.fillText('HI ' + String(this.highScore).padStart(5, '0'), WIDTH - 90, 20);
    }
    ctx.textAlign = 'left';
```

- [ ] **Step 5: Verify in browser**

Clear any existing value first: open devtools → Application →
Local Storage → delete `dinoRunnerHighScore` if present, then reload.
Expected: no "HI" label until score first exceeds 0 during a run,
after which "HI 00000"-style label appears and updates live. Reload
the page after playing: the "HI" value persists and shows
immediately, even before starting a new run. Confirm the key
`dinoRunnerHighScore` is visible under Local Storage in devtools.

- [ ] **Step 6: Commit**

```bash
git add game.js
git commit -m "Persist and display high score via localStorage"
```

---

## Task 11: Bird Obstacle & Unlock Threshold

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Add bird heights and the `Bird` class**

Find:
```js
class Cactus extends Obstacle {
  constructor(variant) {
    const y = GROUND_Y - variant.height;
    super(WIDTH, y, variant.width, variant.height);
    this.segments = variant.segments;
  }

  draw(ctx, isNight) {
    ctx.fillStyle = isNight ? '#ffffff' : '#535353';
    const segWidth = this.width / this.segments;
    for (let i = 0; i < this.segments; i++) {
      const segX = this.x + i * segWidth;
      ctx.fillRect(segX + segWidth * 0.3, this.y, segWidth * 0.4, this.height);
      ctx.fillRect(segX, this.y + this.height * 0.3, segWidth * 0.3, this.height * 0.15);
    }
  }
}
```
Immediately after it (before `class ObstacleSpawner`), insert:
```js

const BIRD_HEIGHTS = [
  GROUND_Y - 25, // low: must jump
  GROUND_Y - 55, // high: must duck
];

class Bird extends Obstacle {
  constructor(y) {
    super(WIDTH, y, 34, 24);
    this.wingFrame = 0;
    this.wingTimer = 0;
  }

  update(dt, speed) {
    super.update(dt, speed);
    this.wingTimer += dt;
    if (this.wingTimer >= 0.2) {
      this.wingTimer = 0;
      this.wingFrame = this.wingFrame === 0 ? 1 : 0;
    }
  }

  draw(ctx, isNight) {
    ctx.fillStyle = isNight ? '#ffffff' : '#535353';
    ctx.fillRect(this.x + 10, this.y + 8, 14, 8);
    if (this.wingFrame === 0) {
      ctx.fillRect(this.x, this.y, 12, 6);
      ctx.fillRect(this.x + 22, this.y, 12, 6);
    } else {
      ctx.fillRect(this.x, this.y + 14, 12, 6);
      ctx.fillRect(this.x + 22, this.y + 14, 12, 6);
    }
  }
}
```

- [ ] **Step 2: Make the spawner choose between cactus and bird**

Find:
```js
  spawn(score) {
    const variant = CACTUS_VARIANTS[Math.floor(Math.random() * CACTUS_VARIANTS.length)];
    return new Cactus(variant);
  }
```
Replace with:
```js
  spawn(score) {
    const canSpawnBird = score >= BIRD_UNLOCK_SCORE;
    const spawnBird = canSpawnBird && Math.random() < 0.3;
    if (spawnBird) {
      const y = BIRD_HEIGHTS[Math.floor(Math.random() * BIRD_HEIGHTS.length)];
      return new Bird(y);
    }
    const variant = CACTUS_VARIANTS[Math.floor(Math.random() * CACTUS_VARIANTS.length)];
    return new Cactus(variant);
  }
```

- [ ] **Step 3: Verify in browser**

Temporarily set `BIRD_UNLOCK_SCORE` to `0` in the constants block,
reload, and start the game. Expected: birds start appearing among
cacti almost immediately, alternating wing-flap frames, at two
distinct heights. For the low bird, confirm only jumping avoids it
(ducking or running into it both collide). For the high bird,
confirm only ducking avoids it (a standing or jumping dino collides,
since the bird sits at head height). Revert `BIRD_UNLOCK_SCORE` to
`300` afterward.

- [ ] **Step 4: Commit**

```bash
git add game.js
git commit -m "Add bird obstacles with score-gated unlock"
```

---

## Task 12: Day/Night Cycle

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Track the day/night milestone**

In the `Game` constructor, find:
```js
    this.highScore = this.loadHighScore();
```
Replace with:
```js
    this.highScore = this.loadHighScore();
    this.lastDayNightMilestone = 0;
```

- [ ] **Step 2: Toggle `isNight` on each score interval**

In `Game.update(dt)`, find:
```js
      if (Math.floor(this.score) > this.highScore) {
        this.highScore = Math.floor(this.score);
        this.saveHighScore();
      }

      this.dino.update(dt, true);
```
Replace with:
```js
      if (Math.floor(this.score) > this.highScore) {
        this.highScore = Math.floor(this.score);
        this.saveHighScore();
      }

      const dayNightMilestone = Math.floor(this.score / DAY_NIGHT_SCORE_INTERVAL);
      if (dayNightMilestone > this.lastDayNightMilestone) {
        this.lastDayNightMilestone = dayNightMilestone;
        this.isNight = !this.isNight;
      }

      this.dino.update(dt, true);
```

- [ ] **Step 3: Reset the milestone on restart**

Find:
```js
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.speed = BASE_SPEED;
    this.state = STATE_RUNNING;
  }
```
Replace with:
```js
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.lastDayNightMilestone = 0;
    this.isNight = false;
    this.speed = BASE_SPEED;
    this.state = STATE_RUNNING;
  }
```

- [ ] **Step 4: Verify in browser**

Temporarily set `DAY_NIGHT_SCORE_INTERVAL` to `20` in the constants
block, reload, and start the game. Expected: within a couple of
seconds the whole canvas flips from white-background/dark-sprites to
black-background/light-sprites (ground, clouds, dino, obstacles,
score text, restart icon all invert together), then flips back at
the next interval, repeating. Revert `DAY_NIGHT_SCORE_INTERVAL` to
`700` afterward.

- [ ] **Step 5: Commit**

```bash
git add game.js
git commit -m "Add score-driven day/night color inversion"
```

---

## Task 13: Sound Effects (Web Audio API)

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Replace the `Sound` class stub**

Find:
```js
class Sound {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {}
  playJump() {}
  playScore() {}
  playHit() {}
}
```
Replace with:
```js
class Sound {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  beep(frequency, duration) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playJump() {
    this.beep(600, 0.1);
  }

  playScore() {
    this.beep(900, 0.08);
  }

  playHit() {
    this.beep(150, 0.3);
  }
}
```

- [ ] **Step 2: Use a real `Sound` instance instead of the temporary stub**

In the `Game` constructor, find:
```js
    this.sound = { playJump() {}, playScore() {}, playHit() {}, ensureContext() {} };
```
Replace with:
```js
    this.sound = new Sound();
```

- [ ] **Step 3: Unlock audio and play the jump beep on user input**

In `handleKeyDown(e)`, find:
```js
  handleKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'ArrowDown') {
      this.dino.duck(true);
      return;
    }

    if (e.code !== 'Space' && e.code !== 'ArrowUp') {
      return;
    }

    if (this.state === STATE_WAITING) {
      this.start();
    } else if (this.state === STATE_RUNNING) {
      this.dino.jump();
    } else if (this.state === STATE_GAMEOVER) {
      this.restart();
    }
  }
```
Replace with:
```js
  handleKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }

    this.sound.ensureContext();

    if (e.code === 'ArrowDown') {
      this.dino.duck(true);
      return;
    }

    if (e.code !== 'Space' && e.code !== 'ArrowUp') {
      return;
    }

    if (this.state === STATE_WAITING) {
      this.start();
    } else if (this.state === STATE_RUNNING) {
      if (this.dino.jump()) {
        this.sound.playJump();
      }
    } else if (this.state === STATE_GAMEOVER) {
      this.restart();
    }
  }
```

- [ ] **Step 4: Play the hit sound on collision**

Find:
```js
  gameOver() {
    this.state = STATE_GAMEOVER;
  }
```
Replace with:
```js
  gameOver() {
    this.state = STATE_GAMEOVER;
    this.sound.playHit();
  }
```

- [ ] **Step 5: Verify in browser**

Reload and start the game (the first keypress unlocks the
`AudioContext`). Expected: a short high blip on every successful
jump (no sound if jump is pressed again while already airborne), a
short mid-pitched blip every time the score crosses a multiple of
100, and a low buzz exactly once on collision. Check devtools console
for no audio-related errors/warnings about a suspended context.

- [ ] **Step 6: Commit**

```bash
git add game.js
git commit -m "Add synthesized jump/score/hit sound effects"
```

---

## Task 14: Touch Controls

**Files:**
- Modify: `game.js`

- [ ] **Step 1: Add touch listeners to the `Game` constructor**

Find:
```js
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
```
Replace with:
```js
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
    this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
    this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
```

- [ ] **Step 2: Add touch handler methods**

Find:
```js
  handleKeyUp(e) {
    if (e.code === 'ArrowDown') {
      this.dino.duck(false);
    }
  }
```
Replace with:
```js
  handleKeyUp(e) {
    if (e.code === 'ArrowDown') {
      this.dino.duck(false);
    }
  }

  handleTouchStart(e) {
    e.preventDefault();
    this.sound.ensureContext();

    if (this.state === STATE_WAITING) {
      this.start();
      return;
    }
    if (this.state === STATE_GAMEOVER) {
      this.restart();
      return;
    }

    const touch = e.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const relativeY = (touch.clientY - rect.top) / rect.height;

    if (relativeY > 0.6) {
      this.dino.duck(true);
    } else if (this.dino.jump()) {
      this.sound.playJump();
    }
  }

  handleTouchEnd(e) {
    e.preventDefault();
    this.dino.duck(false);
  }
```

- [ ] **Step 3: Verify in browser**

Open Chrome DevTools, enable device toolbar (touch emulation), pick
a mobile viewport (e.g., iPhone SE). Expected: tapping the canvas
from the waiting screen starts the game; tapping the upper ~60% of
the canvas while running triggers a jump; touching and holding the
lower ~40% triggers a duck that releases on touch-end; tapping the
canvas on the Game Over screen restarts. Confirm the page itself
does not scroll or zoom while interacting with the canvas.

- [ ] **Step 4: Commit**

```bash
git add game.js
git commit -m "Add touch controls for jump/duck/start/restart"
```

---

## Task 15: Final Visual/Responsive Polish

**Files:**
- Modify: `style.css`

- [ ] **Step 1: Confirm existing responsive rules are sufficient**

`style.css` already sets `#game { width: 100%; height: auto; }` inside
a `max-width: 600px` container (Task 1), and already includes
`-webkit-tap-highlight-color: transparent`, `user-select: none`, and
`overscroll-behavior: none` (Task 1). No CSS changes are required in
this task — it is a verification-only pass.

- [ ] **Step 2: Verify in browser**

Resize the browser window from very narrow (~320px) to wide (~1200px)
and confirm the canvas scales proportionally with no layout shift or
horizontal scrollbar. In devtools device toolbar, check at least two
mobile widths (e.g., 375px and 320px): confirm score/HI text and the
Game Over text remain legible (they scale with the canvas since all
text is drawn in canvas-internal coordinates, not CSS pixels), and
confirm no blue tap-highlight flashes or page rubber-banding occur
when tapping/holding on the canvas.

- [ ] **Step 3: Commit (only if any issue required a CSS fix)**

If Step 2 revealed no issues, skip committing (nothing changed). If a
fix was needed, stage and commit it:
```bash
git add style.css
git commit -m "Polish responsive/touch CSS behavior"
```

---

## Task 16: Full Manual Regression Pass

**Files:** none (verification only)

- [ ] **Step 1: Serve the game two ways**

```bash
open index.html
```
and, in a separate terminal, from the project root:
```bash
python3 -m http.server 8000
```
then open `http://localhost:8000/` in a browser. Confirm both loading
methods behave identically with no console errors.

- [ ] **Step 2: Walk the full checklist**

- [ ] Waiting state shows an idle dino and the start prompt.
- [ ] `Space`/`ArrowUp` starts the game; legs animate; ground/clouds
      scroll.
- [ ] A single jump clears a small cactus and a large cactus.
- [ ] A 2-3 segment cactus cluster is avoided by one jump and collides
      as a single hitbox if mistimed.
- [ ] Holding `ArrowDown` mid-air has no effect until landing.
- [ ] After score ≥ 300, birds appear at low and high altitudes; low
      birds require a jump, high birds require a duck.
- [ ] Speed visibly increases over a long run and never exceeds the
      configured cap.
- [ ] Score increments continuously and beeps every 100 points.
- [ ] High score persists after a full page reload (`Cmd+R`).
- [ ] Day/night inverts every ~700 points, and every element (ground,
      clouds, dino, obstacles, score text, restart icon) inverts
      together.
- [ ] Colliding with an obstacle freezes the world and shows
      "GAME OVER" with a restart icon.
- [ ] `Space` and tapping the restart icon both restart cleanly
      (score, speed, and obstacles reset; day/night resets to day).
- [ ] Touch controls (device toolbar emulation) reproduce every
      keyboard behavior above.
- [ ] No uncaught exceptions appear in the console at any point during
      a full play session from load through several restarts.

- [ ] **Step 3: Fix any regressions found, then re-run the checklist**

If any item fails, fix the responsible code in `game.js` (or
`style.css`), re-verify just that item plus jump/duck/collision as a
smoke check, and commit the fix:
```bash
git add game.js
git commit -m "Fix regression found in final playtest"
```
If everything passes, no commit is needed for this task.
