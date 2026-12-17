/**
 * Layout and belt constants. The dojo look (colours, type, radii) lives in tailwind.config.js.
 * Still read from here: `spacing` (screen padding), `colors.belts` and `BeltType`
 * (belt badge, content types).
 */
export const colors = {
  // Belt Tokens (Milestones / Progression)
  belts: {
    white: {
      belt: '#F8FAFC',
      border: '#CBD5E1',
      text: '#0F172A',
      label: 'White Belt',
    },
    blue: {
      belt: '#2563EB',
      border: '#1D4ED8',
      text: '#FFFFFF',
      label: 'Blue Belt',
    },
    purple: {
      belt: '#7C3AED',
      border: '#6D28D9',
      text: '#FFFFFF',
      label: 'Purple Belt',
    },
    brown: {
      belt: '#92400E',
      border: '#78350F',
      text: '#FFFFFF',
      label: 'Brown Belt',
    },
    black: {
      belt: '#18181B',
      border: '#27272A',
      text: '#FFFFFF',
      label: 'Black Belt',
    },
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export type BeltType = keyof typeof colors.belts;
