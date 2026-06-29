import { CONFIG, getTextColor } from './config.js';
import { getGhostPiece } from './game.js';
import { getCells, getShapeColor, getShapeForValue } from './shapes.js';

function drawTetrisBlock(ctx, x, y, size, value, alpha = 1) {
  if (!value) return;

  const type = getShapeForValue(value);
  const base = getShapeColor(type);

  ctx.globalAlpha = alpha;
  ctx.fillStyle = base;
  ctx.fillRect(x + 1, y + 1, size - 2, size - 2);

  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(x + 2, y + 2, size - 4, 3);
  ctx.fillRect(x + 2, y + 2, 3, size - 4);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 2, y + size - 5, size - 4, 3);
  ctx.fillRect(x + size - 5, y + 2, 3, size - 4);

  ctx.fillStyle = getTextColor(value);
  const fontSize = value >= 1024 ? size * 0.28 : value >= 128 ? size * 0.32 : size * 0.38;
  ctx.font = `bold ${fontSize}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x + size / 2, y + size / 2 + 1);
  ctx.globalAlpha = 1;
}

function drawPieceCells(ctx, piece, size, alpha = 1) {
  for (const { row, col } of getCells(piece)) {
    if (row < 0) continue;
    drawTetrisBlock(ctx, col * size, row * size, size, piece.value, alpha);
  }
}

function drawBoardBackground(ctx) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.fillStyle = CONFIG.BOARD_BG;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 40; i++) {
    const sx = ((i * 137) % 100) / 100 * w;
    const sy = ((i * 89) % 100) / 100 * h;
    ctx.fillStyle = `rgba(120, 120, 255, ${0.04 + (i % 3) * 0.02})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.strokeStyle = CONFIG.BOARD_BORDER;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);

  ctx.strokeStyle = CONFIG.BOARD_GRID;
  ctx.lineWidth = 1;
  const size = CONFIG.CELL_SIZE;
  for (let row = 0; row <= CONFIG.ROWS; row++) {
    ctx.beginPath();
    ctx.moveTo(0, row * size);
    ctx.lineTo(CONFIG.COLS * size, row * size);
    ctx.stroke();
  }
  for (let col = 0; col <= CONFIG.COLS; col++) {
    ctx.beginPath();
    ctx.moveTo(col * size, 0);
    ctx.lineTo(col * size, CONFIG.ROWS * size);
    ctx.stroke();
  }
}

export function setupCanvas(canvas) {
  const width = CONFIG.COLS * CONFIG.CELL_SIZE;
  const height = CONFIG.ROWS * CONFIG.CELL_SIZE;
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

export function renderGame(ctx, state) {
  const { board, activePiece } = state;
  const size = CONFIG.CELL_SIZE;

  drawBoardBackground(ctx);

  for (let row = 0; row < CONFIG.ROWS; row++) {
    for (let col = 0; col < CONFIG.COLS; col++) {
      drawTetrisBlock(ctx, col * size, row * size, size, board[row][col]);
    }
  }

  if (activePiece && state.status === 'playing') {
    const ghost = getGhostPiece(state.board, activePiece);
    if (ghost.row !== activePiece.row) {
      drawPieceCells(ctx, ghost, size, 0.22);
    }
    drawPieceCells(ctx, activePiece, size);
  }
}

export function renderNext(ctx, value) {
  const size = CONFIG.CELL_SIZE;
  const type = getShapeForValue(value);
  const offsets = getCells({ type, value, row: 0, col: 0, rotation: 0 });

  ctx.fillStyle = CONFIG.BOARD_BG;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  const minCol = Math.min(...offsets.map((c) => c.col));
  const maxCol = Math.max(...offsets.map((c) => c.col));
  const minRow = Math.min(...offsets.map((c) => c.row));
  const maxRow = Math.max(...offsets.map((c) => c.row));
  const shapeW = (maxCol - minCol + 1) * size;
  const shapeH = (maxRow - minRow + 1) * size;
  const offsetX = (ctx.canvas.width - shapeW) / 2 - minCol * size;
  const offsetY = (ctx.canvas.height - shapeH) / 2 - minRow * size;

  for (const { row, col } of offsets) {
    drawTetrisBlock(
      ctx,
      col * size + offsetX,
      row * size + offsetY,
      size,
      value
    );
  }
}
