/** @type {import('tailwindcss').Config} */
// Dojo style tokens (docs/design/DOJO_STYLE.md). This file is the single source of truth for the
// new look; src/theme/tokens.ts keeps serving screens that have not moved over yet.
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        paper: '#F6F2EA',
        panel: '#FBF9F4',
        line: '#D9D2C3',
        ink: { DEFAULT: '#1B1B1B', muted: '#6B665C' },
        vermilion: '#C8372D',
        success: '#2F6B4F',
      },
      fontFamily: {
        // Names match the font keys registered in app/_layout.tsx (useFonts).
        heading: ['ShipporiMincho_600SemiBold'],
        body: ['Inter_400Regular'],
        'body-semibold': ['Inter_600SemiBold'],
      },
      fontSize: {
        h1: ['28px', { lineHeight: '36px' }],
        h2: ['22px', { lineHeight: '30px' }],
        h3: ['18px', { lineHeight: '26px' }],
        'body-lg': ['17px', { lineHeight: '26px' }],
        body: ['15px', { lineHeight: '22px' }],
        'body-sm': ['13px', { lineHeight: '18px' }],
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
      },
    },
  },
  plugins: [],
};
