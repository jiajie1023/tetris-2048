import { CONFIG } from './config.js';

/** 數字對應 Tetromino 形狀 */
export const VALUE_SHAPE = {
  2: 'O',
  4: 'I',
  8: 'T',
  16: 'L',
  32: 'J',
  64: 'S',
  128: 'Z',
};

export const SHAPE_ORDER = ['O', 'I', 'T', 'L', 'J', 'S', 'Z'];

/** 經典 Tetris 配色 */
export const SHAPE_COLORS = {
  I: '#00f0f0',
  O: '#f0f000',
  T: '#a000f0',
  S: '#00f000',
  Z: '#f00000',
  J: '#0000f0',
  L: '#f0a000',
};

/** 各形狀 4 種旋轉，座標為 [row, col] 偏移 */
export const SHAPES = {
  I: [
    [[0, 0], [0, 1], [0, 2], [0, 3]],
    [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]],
    [[0, 0], [1, 0], [2, 0], [3, 0]],
  ],
  O: [
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
  ],
  T: [
    [[0, 1], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 0]],
    [[1, 0], [1, 1], [1, 2], [2, 1]],
    [[0, 1], [1, 0], [1, 1], [2, 1]],
  ],
  S: [
    [[0, 1], [0, 2], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[0, 1], [0, 2], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1]],
  ],
  Z: [
    [[0, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 1], [1, 0], [1, 1], [2, 0]],
    [[0, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 1], [1, 0], [1, 1], [2, 0]],
  ],
  J: [
    [[0, 0], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [1, 2]],
    [[0, 2], [1, 2], [2, 0], [2, 1]],
  ],
  L: [
    [[0, 2], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [1, 0], [2, 0], [2, 1]],
    [[0, 0], [0, 1], [0, 2], [1, 0]],
    [[0, 0], [0, 1], [1, 1], [2, 1]],
  ],
};

export const SHAPE_LABELS = {
  O: '正方形 O',
  I: '長條 I',
  T: 'T 型',
  L: 'L 型',
  J: 'J 型',
  S: 'S 型',
  Z: 'Z 型',
};

export function getShapeForValue(value) {
  if (VALUE_SHAPE[value]) return VALUE_SHAPE[value];
  const power = Math.log2(value);
  return SHAPE_ORDER[Math.floor(power) % SHAPE_ORDER.length];
}

export function getShapeColor(type) {
  return SHAPE_COLORS[type] || '#888888';
}

export function getCells(piece) {
  const offsets = SHAPES[piece.type][piece.rotation];
  return offsets.map(([dr, dc]) => ({
    row: piece.row + dr,
    col: piece.col + dc,
  }));
}

export function createPiece(value) {
  const type = getShapeForValue(value);
  const piece = { type, value, row: 0, col: 0, rotation: 0 };

  const cells = getCells(piece);
  const minCol = Math.min(...cells.map((c) => c.col));
  const maxCol = Math.max(...cells.map((c) => c.col));
  const minRow = Math.min(...cells.map((c) => c.row));

  piece.col = Math.floor(CONFIG.COLS / 2) - Math.floor((minCol + maxCol) / 2);
  piece.row = -minRow;

  return piece;
}
