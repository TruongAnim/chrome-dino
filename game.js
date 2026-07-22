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

// ===== Ground =====
class Ground {
  constructor() {
    this.tileWidth = 40;
    this.offset = 0;
  }

  update(dt, speed) {
    this.offset -= speed * dt;
    while (this.offset <= -this.tileWidth) {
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

// ===== Cloud =====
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

// ===== Dino =====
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
    this.isHit = false;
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
    this.isDucking = false;
    this.velocityY = JUMP_VELOCITY;
    return true;
  }

  duck(isDucking) {
    if (isDucking && this.isJumping) {
      return;
    }
    this.isDucking = isDucking;
  }

  hit() {
    this.isHit = true;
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
      if (this.isHit) {
        ctx.strokeStyle = isNight ? '#000000' : '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + w - 8, y);
        ctx.lineTo(x + w - 2, y + 6);
        ctx.moveTo(x + w - 2, y);
        ctx.lineTo(x + w - 8, y + 6);
        ctx.stroke();
      } else {
        ctx.fillRect(x + w - 6, y, 6, 6);
      }
    }

    if (this.isJumping || this.isHit) {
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
    this.isHit = false;
    this.velocityY = 0;
    this.legFrame = 0;
    this.legTimer = 0;
    this.y = this.groundY - this.standHeight;
  }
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

const CACTUS_VARIANTS = [
  { segments: 1, width: 17, height: 35 },
  { segments: 1, width: 25, height: 50 },
  { segments: 2, width: 36, height: 35 },
  { segments: 3, width: 55, height: 35 },
];

const CACTUS_TRUNK_START_FRACTION = 0.3;
const CACTUS_TRUNK_END_FRACTION = 0.7;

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
      ctx.fillRect(
        segX + segWidth * CACTUS_TRUNK_START_FRACTION,
        this.y,
        segWidth * (CACTUS_TRUNK_END_FRACTION - CACTUS_TRUNK_START_FRACTION),
        this.height
      );
      ctx.fillRect(segX, this.y + this.height * 0.3, segWidth * 0.3, this.height * 0.15);
    }
  }

  getHitbox() {
    const inset = 2;
    const segWidth = this.width / this.segments;
    const trunkStart = segWidth * CACTUS_TRUNK_START_FRACTION;
    const trunkEnd = (this.segments - 1) * segWidth + segWidth * CACTUS_TRUNK_END_FRACTION;
    return {
      x: this.x + trunkStart + inset,
      y: this.y + inset,
      width: (trunkEnd - trunkStart) - inset * 2,
      height: this.height - inset * 2,
    };
  }
}

const BIRD_HEIGHTS = [
  GROUND_Y - 40, // low: must jump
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
    const canSpawnBird = score >= BIRD_UNLOCK_SCORE;
    const spawnBird = canSpawnBird && Math.random() < 0.3;
    if (spawnBird) {
      const y = BIRD_HEIGHTS[Math.floor(Math.random() * BIRD_HEIGHTS.length)];
      return new Bird(y);
    }
    const variant = CACTUS_VARIANTS[Math.floor(Math.random() * CACTUS_VARIANTS.length)];
    return new Cactus(variant);
  }

  reset() {
    this.distanceSinceLast = 0;
    this.nextGap = this.randomGap(BASE_SPEED);
  }
}

// ===== Game =====
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = STATE_WAITING;
    this.lastTimestamp = null;
    this.isNight = false;

    this.ground = new Ground();
    this.speed = BASE_SPEED;
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];
    this.dino = new Dino();
    this.obstacles = [];
    this.spawner = new ObstacleSpawner();

    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.sound = new Sound();
    this.highScore = this.loadHighScore();
    this.lastDayNightMilestone = 0;

    this.loop = this.loop.bind(this);
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
    this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
    this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });
    this.canvas.addEventListener('touchcancel', (e) => this.handleTouchEnd(e), { passive: false });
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

  update(dt) {
    if (this.state === STATE_RUNNING) {
      this.elapsedRunning += dt;
      this.speed = Math.min(MAX_SPEED, BASE_SPEED + this.elapsedRunning * SPEED_ACCEL_PER_SEC);

      this.ground.update(dt, this.speed);

      this.clouds.forEach((cloud) => cloud.update(dt, this.speed));
      this.clouds = this.clouds.filter((cloud) => !cloud.isOffscreen());
      if (this.clouds.length < 3) {
        this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
      }

      this.spawner.update(dt, this.speed, this.score, this.obstacles);
      this.obstacles.forEach((obstacle) => obstacle.update(dt, this.speed));
      this.obstacles = this.obstacles.filter((obstacle) => !obstacle.isOffscreen());

      this.dino.update(dt, true);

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

      if (Math.floor(this.score) > this.highScore) {
        this.highScore = Math.floor(this.score);
        this.saveHighScore();
      }

      const dayNightMilestone = Math.floor(this.score / DAY_NIGHT_SCORE_INTERVAL);
      if (dayNightMilestone > this.lastDayNightMilestone) {
        this.lastDayNightMilestone = dayNightMilestone;
        this.isNight = !this.isNight;
      }
    }
  }

  handleKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.repeat) {
      return;
    }

    this.sound.ensureContext();

    if (e.code === 'ArrowDown') {
      if (this.state === STATE_WAITING) {
        this.start();
      } else if (this.state === STATE_RUNNING) {
        this.onDuckChanged(true);
      }
      return;
    }

    if (e.code !== 'Space' && e.code !== 'ArrowUp') {
      return;
    }

    if (this.state === STATE_WAITING) {
      this.start();
      this.onJumpPressed();
    } else if (this.state === STATE_RUNNING) {
      this.onJumpPressed();
    } else if (this.state === STATE_GAMEOVER) {
      this.restart();
    }
  }

  handleKeyUp(e) {
    if (e.code === 'ArrowDown' && this.state === STATE_RUNNING) {
      this.onDuckChanged(false);
    }
  }

  handleTouchStart(e) {
    e.preventDefault();
    this.sound.ensureContext();

    if (this.state === STATE_WAITING) {
      this.start();
      this.onJumpPressed();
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
      this.onDuckChanged(true);
    } else {
      this.onJumpPressed();
    }
  }

  handleTouchEnd(e) {
    e.preventDefault();
    if (e.touches.length === 0) {
      this.onDuckChanged(false);
    }
  }

  start() {
    this.state = STATE_RUNNING;
  }

  restart() {
    this.dino.reset();
    this.obstacles = [];
    this.spawner.reset();
    this.score = 0;
    this.elapsedRunning = 0;
    this.lastScoreMilestone = 0;
    this.lastDayNightMilestone = 0;
    this.isNight = false;
    this.speed = BASE_SPEED;
    this.state = STATE_RUNNING;
  }

  onJumpPressed() {
    if (this.dino.jump()) {
      this.sound.playJump();
    }
  }

  onDuckChanged(isDucking) {
    this.dino.duck(isDucking);
  }

  gameOver() {
    this.state = STATE_GAMEOVER;
    this.dino.hit();
    this.sound.playHit();
  }

  loadHighScore() {
    try {
      const stored = localStorage.getItem(HIGH_SCORE_KEY);
      return stored ? parseInt(stored, 10) : 0;
    } catch (e) {
      return 0;
    }
  }

  saveHighScore() {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
    } catch (e) {
      // localStorage unavailable (private browsing, sandboxed context, etc.) — ignore
    }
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

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = this.isNight ? '#000000' : '#ffffff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
    this.obstacles.forEach((obstacle) => obstacle.draw(ctx, this.isNight));
    this.dino.draw(ctx, this.isNight);

    ctx.fillStyle = this.isNight ? '#ffffff' : '#535353';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.floor(this.score)).padStart(5, '0'), WIDTH - 10, 20);
    if (this.highScore > 0) {
      ctx.fillText('HI ' + String(this.highScore).padStart(5, '0'), WIDTH - 90, 20);
    }
    ctx.textAlign = 'left';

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
}

// ===== Bootstrap =====
const canvasEl = document.getElementById('game');
const game = new Game(canvasEl);
game.init();
