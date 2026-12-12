import fs from 'fs';
import path from 'path';

const css = fs.readFileSync(path.resolve(__dirname, '..', 'styles', 'home.css'), 'utf8');

// These checks protect the CSS constraints behind issue #233. Actual
// geometry still needs checking in a browser at the requested viewport sizes.
const wideStart = css.indexOf('@media (min-width: 601px) {');
const wideEnd = css.indexOf('.noscript-message', wideStart);
const wide = css.slice(wideStart, wideEnd);
const home = '.home-active.container:not(.game-active)';
const body = 'body:has(.home-active.container:not(.game-active))';

function rule(selector) {
  const start = wide.indexOf(selector + ' {');
  if (start === -1) {throw new Error('Missing wide-screen rule: ' + selector);}
  return wide.slice(start, wide.indexOf('}', start));
}

describe('desktop and tablet home layout (#233)', () => {
  test('wide home screen permits page scrolling and lays out the footer below the card', () => {
    const layout = rule(body);
    expect(layout).toContain('height: auto;');
    expect(layout).toContain('max-height: none;');
    expect(layout).toContain('overflow: visible;');
    expect(layout).toContain('flex-direction: column;');
    expect(layout).toContain('align-items: center;');
  });

  test('card grows to fit all content instead of clipping the title', () => {
    const card = rule(home);
    expect(card).toContain('max-height: none;');
    expect(card).toContain('overflow: visible;');
    expect(card).toContain('flex-shrink: 0;');
    expect(card).toContain('justify-content: flex-start;');
    expect(card).toContain('margin: auto auto 0;');
  });

  test('footer stays in normal layout and balances the auto margin', () => {
    const footer = rule(body + ' .site-footer');
    expect(footer).toContain('flex-shrink: 0;');
    expect(footer).toContain('margin-block-end: auto;');
  });

  test('scores wrap on narrow tablets and do not force horizontal overflow', () => {
    const scores = rule(home + ' .score-group');
    expect(scores).toContain('flex-wrap: wrap;');
    expect(scores).toContain('margin: 0;');
    expect(wide).toContain('overflow-wrap: anywhere;');
  });

  test('game screen is excluded from the new home-specific constraints', () => {
    expect(wide).toContain(body);
    expect(wide).toContain(home);
    expect(wide).not.toMatch(/\\.container\\.game-active\\s*\\{/);
    expect(css.slice(0, css.indexOf('@media (min-width: 601px) and (max-width: 1024px)'))).not.toContain(home);
  });
});
