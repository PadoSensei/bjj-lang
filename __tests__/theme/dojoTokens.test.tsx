import React from 'react';
import { render } from '@testing-library/react-native';
import * as Inter from '@expo-google-fonts/inter';
import * as Shippori from '@expo-google-fonts/shippori-mincho';
import { DojoTokenSheet } from '../../src/components/dojo/DojoTokenSheet';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const config = require('../../tailwind.config.js');

describe('dojo theme tokens (UI-3)', () => {
  const extend = config.theme.extend;

  it('defines the approved palette', () => {
    expect(extend.colors).toMatchObject({
      paper: '#F6F2EA',
      panel: '#FBF9F4',
      line: '#D9D2C3',
      ink: { DEFAULT: '#1B1B1B', muted: '#6B665C' },
      vermilion: '#C8372D',
      success: '#2F6B4F',
    });
  });

  it('uses font family names that the font packages really export', () => {
    expect(extend.fontFamily.heading).toEqual(['ShipporiMincho_600SemiBold']);
    expect(extend.fontFamily.body).toEqual(['Inter_400Regular']);
    expect(extend.fontFamily['body-semibold']).toEqual(['Inter_600SemiBold']);
    expect(Shippori.ShipporiMincho_600SemiBold).toBeDefined();
    expect(Inter.Inter_400Regular).toBeDefined();
    expect(Inter.Inter_600SemiBold).toBeDefined();
  });

  it('has a three-size heading and body scale', () => {
    expect(Object.keys(extend.fontSize).sort()).toEqual(['body', 'body-lg', 'body-sm', 'h1', 'h2', 'h3']);
  });

  it('keeps only layout and belt constants in src/theme/tokens.ts', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const tokens = require('../../src/theme/tokens');
    expect(Object.keys(tokens.colors)).toEqual(['belts']);
    expect(tokens.spacing.lg).toBe(16);
    expect(tokens.radii).toBeUndefined();
    expect(tokens.typography).toBeUndefined();
  });
});

describe('DojoTokenSheet', () => {
  it('shows every swatch and Portuguese text with accents', () => {
    const { getByTestId, getByText } = render(<DojoTokenSheet />);
    ['paper', 'panel', 'line', 'ink', 'ink-muted', 'vermilion', 'success'].forEach((n) =>
      expect(getByTestId(`swatch-${n}`)).toBeTruthy()
    );
    expect(getByText('Eu não entendo. Ajuda, por favor!')).toBeTruthy();
    expect(getByText('Ação · Revisão · Dói')).toBeTruthy();
    expect(getByText('Começar')).toBeTruthy();
    expect(getByText('Cumprimentos')).toBeTruthy();
  });
});
