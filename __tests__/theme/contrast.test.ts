/**
 * WCAG contrast of the dojo palette (UI-6). Text needs 4.5:1; borders that
 * identify a control need 3:1.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const colors = require('../../tailwind.config.js').theme.extend.colors;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const c = {
  paper: colors.paper as string,
  panel: colors.panel as string,
  ink: colors.ink.DEFAULT as string,
  muted: colors.ink.muted as string,
  vermilion: colors.vermilion as string,
  success: colors.success as string,
};

describe('dojo palette contrast (UI-6)', () => {
  it.each([
    ['ink', 'paper'],
    ['ink', 'panel'],
    ['muted', 'paper'],
    ['muted', 'panel'],
    ['vermilion', 'paper'],
    ['vermilion', 'panel'],
    ['success', 'paper'],
    ['success', 'panel'],
    ['paper', 'ink'], // primary button text
    ['paper', 'vermilion'], // review-count badge text
  ] as const)('text %s on %s is at least 4.5:1', (fg, bg) => {
    expect(contrast(c[fg], c[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('the ink outline of secondary buttons is at least 3:1 on paper and panel', () => {
    expect(contrast(c.ink, c.paper)).toBeGreaterThanOrEqual(3);
    expect(contrast(c.ink, c.panel)).toBeGreaterThanOrEqual(3);
  });
});
