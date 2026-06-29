import {
  createGameState,
  spawnPiece,
  movePiece,
  rotatePiece,
  hardDrop,
  finalizeLock,
} from './game.js';
import { setupCanvas, renderGame, renderNext } from './render.js';
import { bindInput } from './input.js';
import { loadBestScore, saveBestScore } from './storage.js';
const canvas = document.getElementById('game-canvas');
const nextCanvas = document.getElementById('next-canvas');
const ctx = setupCanvas(canvas);
const nextCtx = nextCanvas.getContext('2d');

const els = {
  score: document.getElementById('score'),
  level: document.getElementById('level'),
  combo: document.getElementById('combo'),
  bestScore: document.getElementById('best-score'),
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayMessage: document.getElementById('overlay-message'),
  overlayBtn: document.getElementById('overlay-btn'),
  btnStart: document.getElementById('btn-start'),
  btnPause: document.getElementById('btn-pause'),
};

let state = createGameState();
let bestScore = loadBestScore();
let lastTime = 0;
let animationId = null;

els.bestScore.textContent = bestScore;

function updateHUD() {
  els.score.textContent = state.score;
  els.level.textContent = state.level;
  els.combo.textContent = state.combo;
  renderNext(nextCtx, state.nextValue);
}

function showOverlay(title, message, btnText) {
  els.overlayTitle.textContent = title;
  els.overlayMessage.textContent = message;
  els.overlayBtn.textContent = btnText;
  els.overlay.classList.remove('hidden');
}

function hideOverlay() {
  els.overlay.classList.add('hidden');
}

function setButtonsPlaying(playing) {
  els.btnStart.disabled = playing;
  els.btnPause.disabled = !playing;
}

function startGame() {
  state = createGameState();
  state.status = 'playing';
  spawnPiece(state);
  hideOverlay();
  setButtonsPlaying(true);
  updateHUD();
  lastTime = performance.now();
  if (!animationId) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

function pauseGame() {
  if (state.status !== 'playing') return;
  state.status = 'paused';
  showOverlay('已暫停', '按繼續或點下方按鈕恢復遊戲', '繼續遊戲');
  setButtonsPlaying(false);
}

function resumeGame() {
  if (state.status !== 'paused') return;
  state.status = 'playing';
  hideOverlay();
  setButtonsPlaying(true);
  lastTime = performance.now();
}

function endGame() {
  state.status = 'gameover';
  bestScore = saveBestScore(state.score);
  els.bestScore.textContent = bestScore;
  showOverlay(
    '遊戲結束',
    `最終分數：${state.score}`,
    '再玩一次'
  );
  setButtonsPlaying(false);
}

function tryMove(dRow, dCol) {
  if (state.status !== 'playing' || !state.activePiece) return false;
  const moved = movePiece(state.board, state.activePiece, dRow, dCol);
  if (moved) {
    state.activePiece = moved;
    return true;
  }
  return false;
}

function tickDrop() {
  if (!tryMove(1, 0)) {
    finalizeLock(state);
    updateHUD();
    if (state.status === 'gameover') {
      endGame();
    }
  }
}

function handleMoveLeft() {
  tryMove(0, -1);
}

function handleMoveRight() {
  tryMove(0, 1);
}

function handleSoftDrop() {
  if (tryMove(1, 0)) {
    state.score += 1;
    updateHUD();
  }
}

function handleRotate() {
  if (state.status !== 'playing' || !state.activePiece) return;
  const rotated = rotatePiece(state.board, state.activePiece);
  if (rotated) {
    state.activePiece = rotated;
  }
}

function handleHardDrop() {
  if (state.status !== 'playing' || !state.activePiece) return;
  const dropped = hardDrop(state.board, state.activePiece);
  const distance = dropped.row - state.activePiece.row;
  state.activePiece = dropped;
  state.score += distance * 2;
  finalizeLock(state);
  updateHUD();
  if (state.status === 'gameover') {
    endGame();
  }
}

function gameLoop(time) {
  animationId = requestAnimationFrame(gameLoop);

  if (state.status !== 'playing') return;

  const delta = time - lastTime;
  lastTime = time;
  state.accumulator += delta;

  while (state.accumulator >= state.tickInterval) {
    state.accumulator -= state.tickInterval;
    tickDrop();
    if (state.status !== 'playing') break;
  }

  renderGame(ctx, state);
}

bindInput({
  moveLeft: handleMoveLeft,
  moveRight: handleMoveRight,
  softDrop: handleSoftDrop,
  rotate: handleRotate,
  hardDrop: handleHardDrop,
});

els.btnStart.addEventListener('click', startGame);
els.btnPause.addEventListener('click', pauseGame);
els.overlayBtn.addEventListener('click', () => {
  if (state.status === 'paused') {
    resumeGame();
  } else {
    startGame();
  }
});

showOverlay('Tetris Battle Merge', '合併相同數字，挑戰高分！', '開始遊戲');
renderGame(ctx, state);
renderNext(nextCtx, state.nextValue);
