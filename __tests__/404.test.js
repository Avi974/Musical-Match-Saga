import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '..');

function parsePage(fileName) {
  const html = fs.readFileSync(path.join(root, fileName), 'utf8');
  return new DOMParser().parseFromString(html, 'text/html');
}

function getFooter(doc) {
  const footer = doc.querySelector('footer.site-footer');
  expect(footer).not.toBeNull();
  return footer;
}

function getFooterLinks(doc) {
  return Array.from(getFooter(doc).querySelectorAll('nav a'), (link) => ({
    text: link.textContent.trim(),
    href: link.getAttribute('href'),
  }));
}

describe('404.html footer', () => {
  test('has the same four links as index.html with paths that work from nested URLs', () => {
    const indexLinks = getFooterLinks(parsePage('index.html'));
    const notFoundLinks = getFooterLinks(parsePage('404.html'));

    expect(notFoundLinks.map(({ text }) => text)).toEqual(
      indexLinks.map(({ text }) => text)
    );
    expect(notFoundLinks).toEqual([
      {
        text: 'Privacy Policy',
        href: '/Musical-Match-Saga/privacy.html',
      },
      {
        text: 'Accessibility Statement',
        href: '/Musical-Match-Saga/accessibility.html',
      },
      {
        text: 'Report a problem',
        href: 'https://github.com/hannahro15/Musical-Match-Saga/issues/new',
      },
      {
        text: 'Source code',
        href: 'https://github.com/hannahro15/Musical-Match-Saga',
      },
    ]);
  });

  test('has the same footer credit text line as index.html', () => {
    const indexCredit = getFooter(parsePage('index.html'))
      .querySelector('.site-footer-credit');
    const notFoundCredit = getFooter(parsePage('404.html'))
      .querySelector('.site-footer-credit');

    expect(indexCredit).not.toBeNull();
    expect(notFoundCredit).not.toBeNull();
    expect(notFoundCredit.textContent.trim()).toBe(indexCredit.textContent.trim());
  });
});
