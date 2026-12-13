/**
 * @jest-environment jsdom
 */
import { showTutorial, hideTutorialOverlay } from '../src/tutorial.js';
import { hasTutorialCompleted, markTutorialCompleted, resetTutorialStatus, TUTORIAL_COMPLETED_KEY } from '../src/storage.js';
import * as utils from '../src/utils.js';

describe('guided tutorial', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="gameBoard"></div><div id="srAnnouncements"></div>';
    localStorage.clear();
    hideTutorialOverlay();
  });

  afterEach(() => {
    hideTutorialOverlay();
    jest.restoreAllMocks();
  });

  test('arranges row 2 cols 0-2 as piano, violin, piano and performs interactive swap on step 0', () => {
    const announceSpy = jest.spyOn(utils, 'announce').mockImplementation(() => {});
    const onComplete = jest.fn();

    showTutorial(onComplete);

    const c0 = document.querySelector('.cell[data-row="2"][data-col="0"]');
    const c1 = document.querySelector('.cell[data-row="2"][data-col="1"]');
    const c2 = document.querySelector('.cell[data-row="2"][data-col="2"]');
    expect(c0.textContent).toBe('🎹');
    expect(c1.textContent).toBe('🎻');
    expect(c2.textContent).toBe('🎹');
    expect(announceSpy).toHaveBeenCalledWith('Swap two adjacent tiles to make a match');

    const actionBtn = document.querySelector('.tutorial-step-action');
    expect(actionBtn).not.toBeNull();
    actionBtn.click();

    // Swapped (2,1) and (2,2), creating 3 pianos in col 1 and advancing to step 1
    expect(c1.textContent).toBe('🎹');
    expect(c2.textContent).toBe('🎻');
    expect(document.querySelector('#tutorial-step-1')).not.toBeNull();
    expect(announceSpy).toHaveBeenCalledWith('Check the objectives above the board');
    expect(onComplete).not.toHaveBeenCalled();
  });

  test('Escape closes overlay, persists completion, and invokes onComplete', () => {
    const onComplete = jest.fn();
    showTutorial(onComplete);
    const overlay = document.querySelector('.tutorial-overlay');
    expect(overlay).not.toBeNull();

    overlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(document.querySelector('.tutorial-overlay')).toBeNull();
    expect(hasTutorialCompleted()).toBe(true);
    expect(localStorage.getItem(TUTORIAL_COMPLETED_KEY)).toBe('true');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  test('Skip advances through every step and completes exactly once', () => {
    const onComplete = jest.fn();
    showTutorial(onComplete);

    for (let step = 0; step < 4; step++) {
      document.querySelector('.tutorial-step-skip').click();
    }

    expect(document.querySelector('.tutorial-overlay')).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(hasTutorialCompleted()).toBe(true);
  });

  test('activating a tutorial cell after closing does not reopen the overlay', () => {
    const onComplete = jest.fn();
    showTutorial(onComplete);
    const overlay = document.querySelector('.tutorial-overlay');
    overlay.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    const cell = document.querySelector('.cell[data-row="2"][data-col="1"]');
    cell.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(document.querySelector('.tutorial-overlay')).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  test('skips immediately when already completed', () => {
    markTutorialCompleted();
    const onComplete = jest.fn();
    showTutorial(onComplete);
    expect(document.querySelector('.tutorial-overlay')).toBeNull();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  test('resetTutorialStatus safely handles storage errors', () => {
    const removeSpy = jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    expect(() => resetTutorialStatus()).not.toThrow();
    removeSpy.mockRestore();
  });
});
