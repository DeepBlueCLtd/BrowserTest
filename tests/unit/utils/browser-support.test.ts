import { describe, it, expect } from 'vitest';
import { isUnsupportedBrowser } from '../../../src/utils/browser-support.js';

const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0';
const CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('isUnsupportedBrowser', () => {
  it('is true for Firefox opening the course from a folder', () => {
    expect(isUnsupportedBrowser(FIREFOX, 'file:')).toBe(true);
  });

  it('is false for Firefox on a web server, where pages do share storage', () => {
    expect(isUnsupportedBrowser(FIREFOX, 'https:')).toBe(false);
  });

  it.each([CHROME, `${CHROME} Edg/140.0.0.0`])('is false for %s', (userAgent) => {
    expect(isUnsupportedBrowser(userAgent, 'file:')).toBe(false);
  });
});
