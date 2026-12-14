const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Máximo tiempo entre frames, para que la pelota no atraviese nada.
const MAX_DT = 1 / 30;
const PADDLE_SPEED = 500; // px/s con teclado

const state = {
  phase: 'serve', // 'serve' | 'playing' | 'paused' | 'won' | 'lost'
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [], // { x, y, w, h, color, alive }
  explosions: [], // { x, y, w, h, color, startTime }
};

const keys = { ArrowLeft: false, ArrowRight: false };
let lastTime = null;

function canMovePaddle() {
  return state.phase === 'serve' || state.phase === 'playing';
}

function setPaddleX(x) {
  const { paddle } = state;
  paddle.x = Math.max(0, Math.min(x, canvas.width - paddle.w));
}

function stickBallToPaddle() {
  const { paddle, ball } = state;
  ball.x = paddle.x + (paddle.w - ball.w) / 2;
  ball.y = paddle.y - ball.h;
}

function update(dt) {
  if (canMovePaddle()) {
    const direction = keys.ArrowRight - keys.ArrowLeft;
    setPaddleX(state.paddle.x + direction * PADDLE_SPEED * dt);
  }
  if (state.phase === 'serve') stickBallToPaddle();
}

window.addEventListener('keydown', (event) => {
  if (!(event.code in keys)) return;
  event.preventDefault();
  keys[event.code] = true;
});

window.addEventListener('keyup', (event) => {
  if (event.code in keys) keys[event.code] = false;
});

// Sin foco no llega el keyup y la paleta seguiría moviéndose sola.
window.addEventListener('blur', () => {
  keys.ArrowLeft = false;
  keys.ArrowRight = false;
});

// Se escucha en window para que la paleta llegue al borde aunque el cursor salga del canvas.
window.addEventListener('mousemove', (event) => {
  if (!canMovePaddle()) return;
  const mouseX = event.clientX - canvas.getBoundingClientRect().left;
  setPaddleX(mouseX - state.paddle.w / 2);
});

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
