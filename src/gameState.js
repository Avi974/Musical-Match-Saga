// gameState.js - Handles game state object and state-reset logic
import { INITIAL_LIVES, TIMER_MODES } from './constants.js';

export const gameState = {
  mode: 'levels',
  matchCount: 0,
  longestCombo: 0,
  movesLeft: 0,
  score: 0,
  totalScore: 0,
  isResolving: false,
  isTransitioning: false,
  level: 1,
  levelComplete: false,
  timer: 0,
  timerInterval: null,
  timerActive: false,
  timerPaused: false,
  modalTimerPaused: false,
  timerMode: 'normal',
  lives: INITIAL_LIVES,
  draggedCell: null,
  touchStartCell: null,
  touchStartX: null,
  touchStartY: null,
  selectedCell: null,
};

/**
 * True for dynamic objective-progress keys (e.g. "violinLeft"), which are
 * distinguished from the fixed "movesLeft" field by the same "Left" suffix.
 * @param {string} key
 * @returns {boolean}
 */
export function isObjectiveKey(key) {
  return key.endsWith('Left') && key !== 'movesLeft';
}

export function isZenMode() {
  return gameState.mode === 'zen';
}

// Zen has no move limit, timer, lives or objectives. Its score starts at
// zero, and only the session's match count and longest combo are tracked
// alongside it. Level and lives are left untouched: Zen is not a level.
export function resetZenState() {
  gameState.mode = 'zen';
  gameState.movesLeft = Infinity;
  gameState.score = 0;
  gameState.totalScore = 0;
  gameState.matchCount = 0;
  gameState.longestCombo = 0;
  Object.keys(gameState).forEach(key => {
    if (isObjectiveKey(key)) {delete gameState[key];}
  });
  gameState.levelComplete = false;
  gameState.timer = 0;
  // Like No timer, timerActive stays true because it also lets the player move.
  gameState.timerActive = true;
  gameState.keepGoingUsed = false;
}

export function resetGameState(config) {
  if (isZenMode()) {
    resetZenState();
    return;
  }
  gameState.movesLeft = config.moves;
  gameState.score = 0;
  Object.keys(gameState).forEach(key => {
    if (isObjectiveKey(key)) {delete gameState[key];}
  });
  if (config.objectives && Array.isArray(config.objectives)) {
    config.objectives.forEach(obj => {
      gameState[obj.label + 'Left'] = obj.count;
    });
  }
  gameState.levelComplete = false;
  // 'off' has no countdown; timerActive stays true because it also lets the
  // player move.
  const factor = (TIMER_MODES[gameState.timerMode] || TIMER_MODES.normal).factor;
  gameState.timer = config.timer * factor;
  gameState.timerActive = true;
}

export function setDraggedCell(cell) {
  gameState.draggedCell = cell;
}
export function setTouchStartCell(cell) {
  gameState.touchStartCell = cell;
}
export function setTouchStartX(x) {
  gameState.touchStartX = x;
}
export function setTouchStartY(y) {
  gameState.touchStartY = y;
}
export function setSelectedCell(cell) {
  gameState.selectedCell = cell;
}
