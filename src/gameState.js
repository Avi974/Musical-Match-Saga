// gameState.js - Handles game state object and state-reset logic
import { INITIAL_LIVES, TIMER_MODES } from './constants.js';

export const gameState = {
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
  objectivesLeft: {},
  draggedCell: null,
  touchStartCell: null,
  touchStartX: null,
  touchStartY: null,
  selectedCell: null,
};

export function resetGameState(config) {
  gameState.movesLeft = config.moves;
  gameState.score = 0;
  gameState.objectivesLeft = {};
  if (config.objectives && Array.isArray(config.objectives)) {
    config.objectives.forEach(obj => {
      gameState.objectivesLeft[obj.label] = obj.count;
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
