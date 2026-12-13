// add tests for levels.js

import { SYMBOLS, SYMBOL_TO_CLASS } from '../src/constants.js';
import { LEVELS, getLevelConfig } from '../src/levels.js';
import { checkWinCondition } from '../src/boardController.js';
import { gameState } from '../src/gameState.js';

describe('LEVELS', () => {

  test('LEVELS is an array of level configurations', () => {
    expect(Array.isArray(LEVELS)).toBe(true);
    expect(LEVELS.length).toBeGreaterThan(0);
    LEVELS.forEach(level => {
      expect(level).toHaveProperty('objectives');
      expect(level).toHaveProperty('moves');
      expect(level).toHaveProperty('timer');
      expect(typeof level.moves).toBe('number');
      expect(typeof level.timer).toBe('number');
    });
  });


  test('LEVELS has unique objectives for each level', () => {
    const objectiveSets = LEVELS.map(level => JSON.stringify(level.objectives));
    const uniqueObjectiveSets = new Set(objectiveSets);
    expect(uniqueObjectiveSets.size).toBe(LEVELS.length);
  });

  test('valid level returns the correct level configuration', () => {
    const levelIndex = 0;
    const levelConfig = LEVELS[levelIndex];
    expect(levelConfig).toBeDefined();
    expect(levelConfig).toHaveProperty('objectives');
    expect(levelConfig).toHaveProperty('moves');
    expect(levelConfig).toHaveProperty('timer');
  });

  test('invalid level index returns undefined', () => {
    const levelIndex = -1;
    const levelConfig = LEVELS[levelIndex];
    expect(levelConfig).toBeUndefined();
  });

  test('levels do not carry the unused winCondition, distractors or note fields', () => {
    LEVELS.forEach(level => {
      expect(level).not.toHaveProperty('winCondition');
      expect(level).not.toHaveProperty('distractors');
      expect(level).not.toHaveProperty('note');
    });
  });

  test('every level has valid limits and unique, correctly labelled objectives', () => {
    const labels = {
      '🎵': 'musicalNote',
      '🎹': 'piano',
      '🎻': 'violin',
      '🎷': 'saxophone',
      '🎺': 'trumpet',
      '🥁': 'drum'
    };

    for (const { moves, timer, objectives } of LEVELS) {
      expect(Number.isInteger(moves)).toBe(true);
      expect(moves).toBeGreaterThan(0);
      expect(Number.isInteger(timer)).toBe(true);
      expect(timer).toBeGreaterThan(0);

      const seen = new Set();
      for (const { symbol, label, count } of objectives) {
        expect(SYMBOLS).toContain(symbol);
        expect(SYMBOL_TO_CLASS[symbol]).toEqual(expect.stringMatching(/^cell-.+$/));
        expect(label).toBe(labels[symbol]);
        expect(Number.isInteger(count)).toBe(true);
        expect(count).toBeGreaterThanOrEqual(1);
        expect(seen.has(symbol)).toBe(false);
        seen.add(symbol);
      }
    }
  });

  test('getLevelConfig returns correct config for valid level index', () => {
    const levelNum = 1;
    const config = getLevelConfig(levelNum);
    expect(config).toBe(LEVELS[levelNum - 1]);
  });

  test('getLevelConfig returns undefined for invalid level index', () => {
    const levelNum = 999;
    const config = getLevelConfig(levelNum);
    expect(config).toBeUndefined();
  });
});

describe('checkWinCondition', () => {

  test('is true for every level when all its objectives are met', () => {
    LEVELS.forEach(level => {
      gameState.objectivesLeft = {};
      level.objectives.forEach(obj => {
        gameState.objectivesLeft[obj.label] = 0;
      });
      expect(checkWinCondition(level)).toBe(true);
    });
  });

  test('is false for every level when its first objective is unmet', () => {
    LEVELS.forEach(level => {
      gameState.objectivesLeft = {};
      level.objectives.forEach(obj => {
        gameState.objectivesLeft[obj.label] = 0;
      });
      gameState.objectivesLeft[level.objectives[0].label] = 1;
      expect(checkWinCondition(level)).toBe(false);
    });
  });
});
