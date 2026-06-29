export const CONFIG = {
  COLS: 10,
  ROWS: 20,
  CELL_SIZE: 28,
  INITIAL_TICK: 800,
  MIN_TICK: 100,
  TICK_DECREASE: 50,
  SCORE_PER_LEVEL: 500,
  LINE_SCORE_BASE: 100,

  BOARD_BG: '#0a0a18',
  BOARD_GRID: '#1c1c3a',
  BOARD_BORDER: '#4a4a8a',
  WELL_SHADOW: '#050510',

  TEXT_COLORS: {
    light: '#1a1a2e',
    dark: '#ffffff',
  },
};

export function getTextColor(value) {
  return value <= 4 ? CONFIG.TEXT_COLORS.light : CONFIG.TEXT_COLORS.dark;
}
