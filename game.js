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

    this.ground = new Ground();
    this.speed = BASE_SPEED;
    this.clouds = [new Cloud(150, 30), new Cloud(400, 45), new Cloud(550, 20)];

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

  update(dt) {
    this.ground.update(dt, this.speed);

    this.clouds.forEach((cloud) => cloud.update(dt, this.speed));
    this.clouds = this.clouds.filter((cloud) => !cloud.isOffscreen());
    if (this.clouds.length < 3) {
      this.clouds.push(new Cloud(WIDTH + Math.random() * 100, 15 + Math.random() * 40));
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = this.isNight ? '#000000' : '#ffffff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    this.clouds.forEach((cloud) => cloud.draw(ctx, this.isNight));
    this.ground.draw(ctx, this.isNight);
  }
}

// ===== Bootstrap =====
const canvasEl = document.getElementById('game');
const game = new Game(canvasEl);
game.init();
