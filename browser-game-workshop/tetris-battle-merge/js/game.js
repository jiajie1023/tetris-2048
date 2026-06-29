import { CONFIG } from './config.js';
import { createPiece, getCells, getShapeForValue } from './shapes.js';

export function createEmptyBoard() {
  return Array.from({ length: CONFIG.ROWS }, () =>
    Array(CONFIG.COLS).fill(0)
  );
}

export function randomCellValue() {
  return Math.random() < 0.85 ? 2 : 4;
}

export function canPlace(board, piece) {
  return getCells(piece).every(({ row, col }) => {
    if (col < 0 || col >= CONFIG.COLS || row >= CONFIG.ROWS) return false;
    if (row < 0) return true;
    return board[row][col] === 0;
  });
}

export function getGhostPiece(board, piece) {
  let ghost = { ...piece };
  while (true) {
    const next = { ...ghost, row: ghost.row + 1 };
    if (!canPlace(board, next)) break;
    ghost = next;
  }
  return ghost;
}

export function movePiece(board, piece, dRow, dCol) {
  const next = { ...piece, row: piece.row + dRow, col: piece.col + dCol };
  return canPlace(board, next) ? next : null;
}

export function rotatePiece(board, piece, direction = 1) {
  const nextRotation = (piece.rotation + direction + 4) % 4;
  const kicks = [
    [0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [0, 1],
  ];

  for (const [dc, dr] of kicks) {
    const candidate = {
      ...piece,
      rotation: nextRotation,
      col: piece.col + dc,
      row: piece.row + dr,
    };
    if (canPlace(board, candidate)) return candidate;
  }
  return null;
}

export function hardDrop(board, piece) {
  return getGhostPiece(board, piece);
}

function applyGravity(board) {
  for (let col = 0; col < CONFIG.COLS; col++) {
    const stack = [];
    for (let row = CONFIG.ROWS - 1; row >= 0; row--) {
      if (board[row][col] !== 0) {
        stack.push(board[row][col]);
      }
    }
    for (let row = CONFIG.ROWS - 1; row >= 0; row--) {
      board[row][col] = stack.length > 0 ? stack.shift() : 0;
    }
  }
}

function mergePass(board) {
  let merged = false;
  let scoreGain = 0;

  for (let row = 0; row < CONFIG.ROWS; row++) {
    for (let col = 0; col < CONFIG.COLS - 1; col++) {
      const a = board[row][col];
      const b = board[row][col + 1];
      if (a !== 0 && a === b) {
        const mergedValue = a * 2;
        board[row][col] = 0;
        board[row][col + 1] = mergedValue;
        scoreGain += mergedValue;
        merged = true;
      }
    }
  }

  for (let col = 0; col < CONFIG.COLS; col++) {
    for (let row = CONFIG.ROWS - 2; row >= 0; row--) {
      const a = board[row][col];
      const b = board[row + 1][col];
      if (a !== 0 && a === b) {
        const mergedValue = a * 2;
        board[row][col] = 0;
        board[row + 1][col] = mergedValue;
        scoreGain += mergedValue;
        merged = true;
      }
    }
  }

  return { merged, scoreGain };
}

export function processMerges(board) {
  let totalScore = 0;
  let chain = 0;

  while (true) {
    const { merged, scoreGain } = mergePass(board);
    if (!merged) break;

    chain++;
    totalScore += Math.round(scoreGain * (1 + 0.5 * (chain - 1)));
    applyGravity(board);
  }

  return { score: totalScore, chain };
}

export function clearFullLines(board) {
  let linesCleared = 0;

  for (let row = CONFIG.ROWS - 1; row >= 0; row--) {
    if (board[row].every((cell) => cell !== 0)) {
      board.splice(row, 1);
      board.unshift(Array(CONFIG.COLS).fill(0));
      linesCleared++;
      row++;
    }
  }

  return linesCleared;
}

export function lockPiece(board, piece) {
  for (const { row, col } of getCells(piece)) {
    if (row >= 0 && row < CONFIG.ROWS && col >= 0 && col < CONFIG.COLS) {
      board[row][col] = piece.value;
    }
  }
}

export function createGameState() {
  const nextValue = randomCellValue();
  return {
    status: 'idle',
    board: createEmptyBoard(),
    activePiece: null,
    nextValue,
    score: 0,
    level: 1,
    combo: 0,
    lines: 0,
    tickInterval: CONFIG.INITIAL_TICK,
    accumulator: 0,
  };
}

export function spawnPiece(state) {
  const piece = createPiece(state.nextValue);
  state.nextValue = randomCellValue();

  if (!canPlace(state.board, piece)) {
    state.activePiece = null;
    state.status = 'gameover';
    return false;
  }

  state.activePiece = piece;
  return true;
}

export function finalizeLock(state) {
  const { board, activePiece } = state;
  lockPiece(board, activePiece);

  const { score: mergeScore, chain } = processMerges(board);
  state.score += mergeScore;
  state.combo = chain;

  const lines = clearFullLines(board);
  if (lines > 0) {
    state.lines += lines;
    state.score += CONFIG.LINE_SCORE_BASE * lines * state.level * lines;
  }

  updateLevel(state);
  spawnPiece(state);
}

function updateLevel(state) {
  const newLevel = Math.floor(state.score / CONFIG.SCORE_PER_LEVEL) + 1;
  if (newLevel > state.level) {
    state.level = newLevel;
    state.tickInterval = Math.max(
      CONFIG.MIN_TICK,
      CONFIG.INITIAL_TICK - (state.level - 1) * CONFIG.TICK_DECREASE
    );
  }
}

export { getShapeForValue };
