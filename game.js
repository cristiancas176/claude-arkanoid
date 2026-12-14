const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Máximo tiempo entre frames, para que la pelota no atraviese nada.
const MAX_DT = 1 / 30;

const state = {
  phase: 'serve', // 'serve' | 'playing' | 'paused' | 'won' | 'lost'
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [], // { x, y, w, h, color, alive }
  explosions: [], // { x, y, w, h, color, startTime }
};

let lastTime = null;

function update(dt) {}

function draw() {
  const { paddle, ball } = state;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);
}

function loop(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
  lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

loadSpritesheet(() => requestAnimationFrame(loop));
