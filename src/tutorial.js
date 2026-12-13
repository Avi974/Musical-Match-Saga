// tutorial.js - Guided tutorial for first-time players

import { pauseTimer, resumeTimer } from './timer.js';
import { announce } from './utils.js';
import { showElement, hideElement } from './utils.js';
import { getLevelConfig } from './levels.js';
import * as dom from './domElements.js';
import { hasTutorialCompleted, markTutorialCompleted, resetTutorialStatus } from './storage.js';

/**
 * Check if the tutorial has been completed.
 * @returns {boolean}
 */
export function hasCompletedTutorial() {
  return hasTutorialCompleted();
}

/**
 * Mark the tutorial as completed in storage.
 */
export function markTutorialCompletedWrapper() {
  markTutorialCompleted();
}

/**
 * Reset the tutorial status, clearing the completed flag.
 * Useful for replaying the tutorial from How to Play.
 */
export function resetTutorialStatusWrapper() {
  resetTutorialStatus();
}

/** Tutorial step configurations */
const TUTORIAL_STEPS = [
  {
    id: 'make-swap',
    title: 'Make Your First Match',
    description:
      'Swap two adjacent tiles to create a match of 3 or more identical symbols. ' +
      'Try swapping the violin tile next to the piano tile to make a match!',
    highlight: 'swap',
    announcement: 'Swap two adjacent tiles to make a match',
    keyBindings: ['Left/Right arrows to navigate, Enter to select'],
  },
  {
    id: 'objectives',
    title: 'Check the Objectives',
    description:
      'Above the board you\'ll see objectives — the items you need to collect. ' +
      'In this level, collect 5 violins and 5 pianos. Watch the counters above the board!',
    highlight: 'objectives',
    announcement: 'Check the objectives above the board',
    keyBindings: ['Tab to navigate HUD, Esc to close'],
  },
  {
    id: 'moves-timer',
    title: 'Watch the Moves and Timer',
    description:
      'You have 15 moves to complete the objectives. The timer counts down from 75 seconds. ' +
      'Watch both — running out of moves or time ends the level!',
    highlight: 'moves-timer',
    announcement: 'Watch the moves and timer',
    keyBindings: ['Tab moves between moves, timer, and score'],
  },
  {
    id: 'lives',
    title: 'Lives',
    description:
      'You start with 5 lives. Losing all lives ends the level. Make matches wisely!',
    highlight: 'lives',
    announcement: 'Watch your lives counter',
    keyBindings: ['Tab to navigate HUD elements'],
  },
];

function insertTutorialStyles() {
  if (document.getElementById('tutorial-styles')) { return; }

  const style = document.createElement('style');
  style.id = 'tutorial-styles';
  style.textContent = `
    .tutorial-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.4);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .tutorial-step {
      background: white;
      padding: 24px;
      border-radius: 16px;
      max-width: 500px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      position: relative;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      z-index: 1001;
    }

    .tutorial-step-title {
      margin: 0 0 16px;
      font-size: 1.25rem;
      font-weight: 700;
      color: #2d1b69;
    }

    .tutorial-step-desc {
      margin: 0 0 24px;
      line-height: 1.5;
      color: #333;
      font-size: 0.95rem;
    }

    .tutorial-step-keys {
      margin: 0 0 20px;
      font-size: 0.85rem;
      color: #666;
    }

    .tutorial-step-skip {
      position: absolute;
      top: 8px;
      right: 8px;
      background: none;
      border: none;
      color: #666;
      font-size: 0.85rem;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .tutorial-step-skip:hover {
      background: #f0f0f0;
    }

    .tutorial-hint {
      background: #e8deff;
      border: 2px solid #b9a8e8;
      border-radius: 16px;
      padding: 8px 12px;
      margin: 8px 0;
      font-size: 0.85rem;
    }

    .tutorial-close {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 24px;
      height: 24px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1.2rem;
      color: #666;
    }

    .tutorial-close:hover {
      color: #2d1b69;
    }

    .tutorial-highlight {
      border: 2px solid #2d1b69 !important;
    }
  `;
  document.head.appendChild(style);
}

function removeTutorialStyles() {
  const style = document.getElementById('tutorial-styles');
  if (style) { style.remove(); }
}

function highlightElement(selector, className = 'tutorial-highlight') {
  const el = document.querySelector(selector);
  if (el) {
    el.classList.add(className);
  }
}

function unhighlightAll() {
  const highlighted = document.querySelectorAll('.tutorial-highlight');
  highlighted.forEach((el) => el.classList.remove('tutorial-highlight'));
}

function showTutorialStep(stepIndex, onComplete) {
  insertTutorialStyles();

  const step = TUTORIAL_STEPS[stepIndex];

  // Unhighlight everything first
  unhighlightAll();

  // Highlight the appropriate element(s) for this step
  if (step.highlight === 'swap') {
    highlightElement('.cell[data-row="2"][data-col="2"]');
    highlightElement('.cell[data-row="2"][data-col="1"]');
  } else if (step.highlight === 'objectives') {
    highlightElement('#objective-counters');
  } else if (step.highlight === 'moves-timer') {
    highlightElement('#movesDisplay');
    highlightElement('#timerDisplay');
  } else if (step.highlight === 'lives') {
    highlightElement('#livesDisplay');
  }

  // Create the overlay and step content
  const overlay = document.createElement('div');
  overlay.className = 'tutorial-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', `tutorial-step-title-${stepIndex}`);
  overlay.setAttribute('aria-describedby', `tutorial-step-desc-${stepIndex}`);

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'tutorial-close';
  closeBtn.setAttribute('aria-label', 'Close tutorial');
  closeBtn.innerHTML = '×';
  closeBtn.addEventListener('click', () => { hideTutorial(); if (onComplete) onComplete(); });

  // Step content
  const stepContent = document.createElement('div');
  stepContent.className = 'tutorial-step';
  stepContent.setAttribute('id', `tutorial-step-${stepIndex}`);
  stepContent.setAttribute('role', 'dialog');
  stepContent.setAttribute('aria-modal', 'true');
  stepContent.setAttribute('aria-labelledby', `tutorial-step-title-${stepIndex}`);
  stepContent.setAttribute('aria-describedby', `tutorial-step-desc-${stepIndex}`);

  // Key bindings
  const keysHtml = step.keyBindings
    .map((k) => `<span>${k}</span>`)
    .join(' ');

  stepContent.innerHTML = `
    <h2 id="tutorial-step-title-${stepIndex}" class="tutorial-step-title">${step.title}</h2>
    <p id="tutorial-step-desc-${stepIndex}" class="tutorial-step-desc">${step.description}</p>
    <p class="tutorial-step-keys">Keyboard: ${keysHtml}</p>
    <button class="tutorial-step-skip" aria-label="Skip this step">Skip</button>
  `;

  overlay.appendChild(stepContent);
  overlay.appendChild(closeBtn);
  document.body.appendChild(overlay);

  // Set up skip button
  const skipBtn = stepContent.querySelector('.tutorial-step-skip');
  skipBtn.addEventListener('click', () => {
    if (stepIndex < TUTORIAL_STEPS.length - 1) {
      hideTutorial();
      showTutorialStep(stepIndex + 1, onComplete);
    } else {
      // Last step - tutorial completed
      hideTutorial();
      if (onComplete) onComplete();
    }
  });

  // Set up keyboard navigation
  setupKeyboardNavigation(overlay, skipBtn);
}

function setupKeyboardNavigation(overlay, skipBtn) {
  const focusableSelectors = [
    'button:not([disabled])',
    '[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ];

  const focusableElements = overlay.querySelectorAll(
    focusableSelectors.join(', ')
  );

  let tabIndex = 0;

  function focusNext() {
    tabIndex = (tabIndex + 1) % focusableElements.length;
    focusableElements[tabIndex].focus();
  }

  function focusPrevious() {
    tabIndex =
      (tabIndex - 1 + focusableElements.length) % focusableElements.length;
    focusableElements[tabIndex].focus();
  }

  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      if (focusableElements[tabIndex] === skipBtn || 
          (focusableElements.length > 0 && document.activeElement === skipBtn)) {
        skipBtn.click();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusPrevious();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      hideTutorial();
      if (onComplete) onComplete();
    }
  });

  // Make skip button reachable via Tab
  skipBtn.tabIndex = 0;
}

function hideTutorial() {
  const overlay = document.querySelector('.tutorial-overlay');
  if (overlay) {
    overlay.remove();
  }
  removeTutorialStyles();
}

/**
 * Show the tutorial, calling onComplete when the player finishes or skips.
 * If the tutorial was already completed, calls onComplete immediately.
 * @param {Function} onComplete - Called when tutorial is done
 */
export function showTutorial(onComplete) {
  // If already completed, skip straight to game
  if (hasCompletedTutorial()) {
    if (onComplete) onComplete();
    return;
  }

  // Set up the tutorial board cells in the DOM before showing the overlay
  setupTutorialBoard();

  resetTutorialStatusWrapper();
  showTutorialStep(0, onComplete);
}

/** Ensure the game board has tutorial cells pre-populated with a fixed layout
 * featuring one obvious match (violin next to piano in row 2).
 * Call this before showing the tutorial so highlights can find the cells.
 */
export function setupTutorialBoard() {
  // Create a fixed board with one obvious match:
  // Row 2, cols 1-2: piano, violin (adjacent, creating a match opportunity)
  // Row 2, cols 3-4: trumpet, drum
  // This ensures .cell[data-row="2"][data-col="2"] etc. exist in the DOM.

  const cellsToCreate = [
    // Row 2: the key swap area
    { row: 2, col: 0, symbol: '🥁' },
    { row: 2, col: 1, symbol: '🎹' },   // piano
    { row: 2, col: 2, symbol: '🎻' },   // violin - creates match with piano at col 1
    { row: 2, col: 3, symbol: '🎺' },   // trumpet
    { row: 2, col: 4, symbol: '🥁' },   // drum
    { row: 2, col: 5, symbol: '🎷' },   // saxophone
    { row: 2, col: 6, symbol: '🎵' },   // musical note

    // Fill remaining cells in row 2
    // (cols already set above are 0-6, so all covered)

    // Other rows - minimal content
    { row: 1, col: 0, symbol: '🎺' },
    { row: 1, col: 1, symbol: '🥁' },
    { row: 1, col: 2, symbol: '🎵' },
    { row: 1, col: 3, symbol: '🎹' },
    { row: 1, col: 4, symbol: '🥁' },
    { row: 1, col: 5, symbol: '🎺' },
    { row: 1, col: 6, symbol: '🎵' },

    { row: 3, col: 0, symbol: '🥁' },
    { row: 3, col: 1, symbol: '🎹' },
    { row: 3, col: 2, symbol: '🎷' },
    { row: 3, col: 3, symbol: '🥁' },
    { row: 3, col: 4, symbol: '🎺' },
    { row: 3, col: 5, symbol: '🎵' },
    { row: 3, col: 6, symbol: '🎹' },

    // Rows 0, 4, 5, 6 - just fill with random symbols
    // Row 0
    { row: 0, col: 0, symbol: '🎷' },
    { row: 0, col: 1, symbol: '🥁' },
    { row: 0, col: 2, symbol: '🎺' },
    { row: 0, col: 3, symbol: '🎵' },
    { row: 0, col: 4, symbol: '🎹' },
    { row: 0, col: 5, symbol: '🥁' },
    { row: 0, col: 6, symbol: '🎺' },

    // Row 4
    { row: 4, col: 0, symbol: '🎺' },
    { row: 4, col: 1, symbol: '🥁' },
    { row: 4, col: 2, symbol: '🎵' },
    { row: 4, col: 3, symbol: '🎹' },
    { row: 4, col: 4, symbol: '🥁' },
    { row: 4, col: 5, symbol: '🎺' },
    { row: 4, col: 6, symbol: '🎵' },

    // Row 5
    { row: 5, col: 0, symbol: '🎵' },
    { row: 5, col: 1, symbol: '🎹' },
    { row: 5, col: 2, symbol: '🥁' },
    { row: 5, col: 3, symbol: '🎺' },
    { row: 5, col: 4, symbol: '🎵' },
    { row: 5, col: 5, symbol: '🎹' },
    { row: 5, col: 6, symbol: '🥁' },

    // Row 6
    { row: 6, col: 0, symbol: '🎺' },
    { row: 6, col: 1, symbol: '🥁' },
    { row: 6, col: 2, symbol: '🎵' },
    { row: 6, col: 3, symbol: '🎹' },
    { row: 6, col: 4, symbol: '🥁' },
    { row: 6, col: 5, symbol: '🎺' },
    { row: 6, col: 6, symbol: '🎵' },
  ];

  // Ensure gameBoard exists and has the right structure
  if (!dom.gameBoard) { return; }

  // Clear existing board content
  dom.gameBoard.innerHTML = '';

  // Create cells with proper data attributes for tutorial highlighting
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.tabIndex = 0;
      cell.setAttribute('role', 'button');
      cell.draggable = true;

      const sym = cellsToCreate.find(c => c.row === row && c.col === col);
      cell.textContent = sym ? sym.symbol : '🎵';

      // Add class based on symbol for styling
      const classMap = {
        '🎵': 'cell-musicalnote',
        '🎹': 'cell-piano',
        '🎻': 'cell-violin',
        '🎺': 'cell-trumpet',
        '🥁': 'cell-drum',
        '🎷': 'cell-saxophone'
      };
      cell.classList.add(classMap[cell.textContent] || 'cell-musicalnote');

      dom.gameBoard.appendChild(cell);
    }
  }
}