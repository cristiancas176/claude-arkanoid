const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Máximo tiempo entre frames, para que la pelota no atraviese nada.
const MAX_DT = 1 / 30;
const PADDLE_SPEED = 500; // px/s con teclado
const SERVE_MIN_ANGLE = 20; // grados respecto a la vertical
const SERVE_MAX_ANGLE = 60;
const WALL = { x: 80, y: 60, columns: 10, blockW: 64, blockH: 32 };
const BLOCK_POINTS = 10;
const ROW_COLORS = ['red', 'yellow', 'cyan', 'magenta', 'hotpink', 'green']; // de arriba abajo

// Cada fila de layout tiene WALL.columns caracteres: '#' es un bloque y '.' un hueco.
// speed es la velocidad de la pelota en px/s.
const LEVELS = [
  {
    // Muro: 60 bloques
    speed: 360,
    layout: [
      '##########',
      '##########',
      '##########',
      '##########',
      '##########',
      '##########',
    ],
  },
  {
    // Pirámide: 30 bloques
    speed: 410,
    layout: [
      '....##....',
      '...####...',
      '..######..',
      '.########.',
      '##########',
    ],
  },
  {
    // Damero: 30 bloques
    speed: 460,
    layout: [
      '#.#.#.#.#.',
      '.#.#.#.#.#',
      '#.#.#.#.#.',
      '.#.#.#.#.#',
      '#.#.#.#.#.',
      '.#.#.#.#.#',
    ],
  },
];

// El color depende de la fila, no del bloque.
function createBlocks(layout) {
  return layout.flatMap((cells, row) =>
    [...cells].flatMap((cell, column) =>
      cell === '#'
        ? [
            {
              x: WALL.x + column * WALL.blockW,
              y: WALL.y + row * WALL.blockH,
              w: WALL.blockW,
              h: WALL.blockH,
              color: ROW_COLORS[row],
              alive: true,
            },
          ]
        : [],
    ),
  );
}

const sounds = {
  bounce: new Audio('assets/sounds/ball-bounce.mp3'),
  break: new Audio('assets/sounds/break-sound.mp3'),
};

// Vuelve al inicio para que suene aunque el anterior no haya terminado.
function playSound(sound) {
  if (state.muted) return;
  sound.currentTime = 0;
  // Si el navegador bloquea el audio, el juego sigue sin sonido.
  sound.play().catch(() => {});
}

// Melodías generadas con Web Audio: onda cuadrada a volumen bajo.
const MELODY_VOLUME = 0.05;
const VICTORY_MELODY = { notes: [523, 659, 784, 1047], noteDuration: 0.12 }; // Hz, s
const DEFEAT_MELODY = { notes: [392, 330, 262, 196], noteDuration: 0.18 };

// Un único contexto, creado tras la primera pulsación: antes el navegador lo bloquea.
let audioContext = null;

function unlockAudio() {
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  } catch {
    // Sin Web Audio el juego sigue sin melodías.
  }
}

function playMelody({ notes, noteDuration }) {
  if (!audioContext || state.muted) return;
  const start = audioContext.currentTime;
  notes.forEach((frequency, i) => {
    const noteStart = start + i * noteDuration;
    const noteEnd = noteStart + noteDuration;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = frequency;
    // Bajar el volumen al final de cada nota evita chasquidos.
    gain.gain.setValueAtTime(MELODY_VOLUME, noteStart);
    gain.gain.linearRampToValueAtTime(0, noteEnd);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(noteStart);
    oscillator.stop(noteEnd);
  });
}

const state = {
  phase: 'serve', // 'serve' | 'playing' | 'paused' | 'cleared' | 'won' | 'lost'
  level: 0, // índice en LEVELS; en pantalla se muestra level + 1
  muted: false, // lo cambia M; ni el cambio de nivel ni el reinicio lo tocan
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [], // { x, y, w, h, color, alive }
  explosions: [], // { x, y, w, h, color, startTime }
};
state.blocks = createBlocks(currentLevel().layout);

function currentLevel() {
  return LEVELS[state.level];
}

const keys = { ArrowLeft: false, ArrowRight: false };
let lastTime = null;
let phaseBeforePause = null;
let clock = 0; // ms de juego; no avanza en pausa, así las explosiones se congelan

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

function serve() {
  if (state.phase !== 'serve') return;
  const degrees = SERVE_MIN_ANGLE + Math.random() * (SERVE_MAX_ANGLE - SERVE_MIN_ANGLE);
  const angle = (degrees * Math.PI) / 180;
  const side = Math.random() < 0.5 ? -1 : 1;
  const { speed } = currentLevel();
  stickBallToPaddle();
  state.ball.vx = side * speed * Math.sin(angle);
  state.ball.vy = -speed * Math.cos(angle);
  state.phase = 'playing';
}

function resetBall() {
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.phase = 'serve';
  stickBallToPaddle();
}

function loseLife() {
  state.lives -= 1;
  if (state.lives === 0) {
    state.phase = 'lost';
    playMelody(DEFEAT_MELODY);
  } else {
    resetBall();
  }
}

// Tras ganar o perder, la partida empieza de nuevo en el nivel 1.
function restart() {
  state.level = 0;
  state.score = 0;
  state.lives = 3;
  state.blocks = createBlocks(currentLevel().layout);
  state.explosions = [];
  resetBall();
}

// Carga el nivel siguiente con la pelota en la paleta; puntos y vidas se conservan.
function nextLevel() {
  state.level += 1;
  state.blocks = createBlocks(currentLevel().layout);
  state.explosions = [];
  resetBall();
}

// Espacio y clic: reinician tras ganar o perder, pasan de nivel tras superarlo; si no, sacan.
function pressAction() {
  if (isLastBlockAnimating()) return;
  if (state.phase === 'won' || state.phase === 'lost') restart();
  else if (state.phase === 'cleared') nextLevel();
  else serve();
}

function bounceOnWalls() {
  const { ball } = state;
  if (ball.x < 0) {
    ball.x = 0;
    ball.vx = Math.abs(ball.vx);
    playSound(sounds.bounce);
  } else if (ball.x + ball.w > canvas.width) {
    ball.x = canvas.width - ball.w;
    ball.vx = -Math.abs(ball.vx);
    playSound(sounds.bounce);
  }
  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
    playSound(sounds.bounce);
  }
}

// Solo rebota si la pelota llega desde arriba; un golpe de lado no la salva.
function bounceOnPaddle(previousBottom) {
  const { paddle, ball } = state;
  const cameFromAbove = previousBottom <= paddle.y;
  const reachedPaddle = ball.y + ball.h >= paddle.y;
  const overlapsX = ball.x + ball.w > paddle.x && ball.x < paddle.x + paddle.w;
  if (ball.vy > 0 && cameFromAbove && reachedPaddle && overlapsX) {
    ball.y = paddle.y - ball.h;
    ball.vy = -ball.vy;
    playSound(sounds.bounce);
  }
}

// Tamaño del solape entre dos rectángulos en cada eje; <= 0 si no se tocan.
function overlap(a, b) {
  return {
    x: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
    y: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y),
  };
}

// El bloque que más solapa la pelota: en la junta entre dos bloques, es el que ha golpeado.
function findHitBlock() {
  let hit = null;
  let hitArea = 0;
  for (const block of state.blocks) {
    if (!block.alive) continue;
    const { x, y } = overlap(state.ball, block);
    if (x > 0 && y > 0 && x * y > hitArea) {
      hit = block;
      hitArea = x * y;
    }
  }
  return hit;
}

// Rompe como máximo un bloque y rebota en el eje del lado golpeado.
function hitBlocks(previous) {
  const { ball } = state;
  const block = findHitBlock();
  if (!block) return;
  block.alive = false;
  playSound(sounds.break);
  const { x, y, w, h, color } = block;
  state.explosions.push({ x, y, w, h, color, startTime: clock });
  state.score += BLOCK_POINTS;
  if (state.blocks.every((other) => !other.alive)) {
    state.phase = state.level < LEVELS.length - 1 ? 'cleared' : 'won';
  }

  const before = overlap(previous, block);
  let vertical = before.y <= 0; // venía de arriba o de abajo
  const horizontal = before.x <= 0; // venía de un lado
  if (vertical === horizontal) {
    // Golpe en una esquina: manda el eje con menos penetración.
    const now = overlap(ball, block);
    vertical = now.y <= now.x;
  }

  if (vertical) {
    ball.y = ball.vy > 0 ? block.y - ball.h : block.y + block.h;
    ball.vy = -ball.vy;
  } else {
    ball.x = ball.vx > 0 ? block.x - ball.w : block.x + block.w;
    ball.vx = -ball.vx;
  }
}

function moveBall(dt) {
  const { ball } = state;
  const previous = { ...ball };
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  bounceOnWalls();
  bounceOnPaddle(previous.y + previous.h);
  hitBlocks(previous);
  if (ball.y > canvas.height) loseLife();
}

function updateExplosions(dt) {
  if (state.phase === 'paused') return;
  clock += dt * 1000;
  const wasAnimating = isLastBlockAnimating();
  state.explosions = state.explosions.filter((e) => clock - e.startTime < EXPLOSION_DURATION);
  // Suena cuando aparece el mensaje de victoria, una sola vez.
  if (wasAnimating && !isLastBlockAnimating() && state.phase === 'won') playMelody(VICTORY_MELODY);
}

function update(dt) {
  updateExplosions(dt);
  if (canMovePaddle()) {
    const direction = keys.ArrowRight - keys.ArrowLeft;
    setPaddleX(state.paddle.x + direction * PADDLE_SPEED * dt);
  }
  if (state.phase === 'serve') stickBallToPaddle();
  else if (state.phase === 'playing') moveBall(dt);
}

window.addEventListener('keydown', (event) => {
  unlockAudio();
  if (event.code === 'Space') {
    event.preventDefault();
    if (!event.repeat) pressAction();
    return;
  }
  if (event.code === 'KeyP') {
    if (!event.repeat) togglePause();
    return;
  }
  if (event.code === 'KeyM') {
    if (!event.repeat) state.muted = !state.muted;
    return;
  }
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

canvas.addEventListener('mousedown', (event) => {
  unlockAudio();
  if (event.button === 0) pressAction();
});

function drawHud() {
  ctx.fillStyle = '#fff';
  ctx.font = '20px monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`Puntos: ${state.score}`, 16, 30);
  ctx.textAlign = 'center';
  ctx.fillText(`Nivel: ${state.level + 1}`, canvas.width / 2, 30);
  drawLives();
}

// Una pelota por vida, alineadas a la derecha y con la etiqueta delante.
function drawLives() {
  const { w, h } = state.ball;
  const gap = 6;
  const left = canvas.width - 16 - state.lives * (w + gap) + gap;
  ctx.textAlign = 'right';
  ctx.fillText('Vidas:', left - 10, 30);
  for (let i = 0; i < state.lives; i++) {
    drawSprite(ctx, 'ball', left + i * (w + gap), 30 - h / 2, w, h);
  }
}

// La victoria y el nivel superado esperan a que el último bloque termine de romperse.
function isLastBlockAnimating() {
  return (state.phase === 'won' || state.phase === 'cleared') && state.explosions.length > 0;
}

function drawClearedMessage() {
  if (state.phase !== 'cleared' || isLastBlockAnimating()) return;
  const centerX = canvas.width / 2;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(`Nivel ${state.level + 1} superado`, centerX, 320);
  ctx.font = '20px monospace';
  ctx.fillText('Pulsa Espacio o haz clic para continuar', centerX, 370);
}

function drawEndMessage() {
  if (state.phase !== 'won' && state.phase !== 'lost') return;
  if (isLastBlockAnimating()) return;
  const centerX = canvas.width / 2;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(state.phase === 'won' ? '¡Has ganado!' : 'Has perdido', centerX, 320);
  ctx.font = '20px monospace';
  ctx.fillText(`Puntos: ${state.score}`, centerX, 370);
  ctx.fillText('Pulsa Espacio o haz clic para jugar otra vez', centerX, 410);
}

function togglePause() {
  if (state.phase === 'paused') {
    state.phase = phaseBeforePause;
  } else if (state.phase === 'serve' || state.phase === 'playing') {
    phaseBeforePause = state.phase;
    state.phase = 'paused';
  }
}

function drawPauseMessage() {
  if (state.phase !== 'paused') return;
  const centerX = canvas.width / 2;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 48px monospace';
  ctx.fillText('Pausa', centerX, 320);
  ctx.font = '20px monospace';
  ctx.fillText('Pulsa P para seguir', centerX, 370);
}

function drawExplosions() {
  for (const { x, y, w, h, color, startTime } of state.explosions) {
    const frames = EXPLOSION_FRAMES[color];
    const index = Math.floor(((clock - startTime) / EXPLOSION_DURATION) * frames.length);
    drawFrame(ctx, frames[Math.min(index, frames.length - 1)], x, y, w, h);
  }
}

function draw() {
  const { paddle, ball } = state;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const block of state.blocks) {
    if (block.alive) drawSprite(ctx, `block_${block.color}`, block.x, block.y, block.w, block.h);
  }
  drawExplosions();
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);
  drawHud();
  drawClearedMessage();
  drawEndMessage();
  drawPauseMessage();
}

function loop(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DT);
  lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

loadSpritesheet(() => requestAnimationFrame(loop));
