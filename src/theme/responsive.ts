/**
 * Mobile-first responsive layout utilities (#76 / P2.5-8).
 *
 * Usage:
 *   const { isSmall, isTablet } = useResponsive();
 *   const colWidth = col(1, 2, spacing.sm); // 1-of-2 columns with 8pt gutter
 */
import { useEffect, useState } from 'react';
import { Dimensions } from 'react-native';
import type { DimensionValue } from 'react-native';

/** Layout breakpoints in dp (density-independent pixels). */
export const BREAKPOINTS = {
  /** iPhone SE 3rd gen and narrow phones */
  sm: 320,
  /** iPhone 14, 15, typical Android mid-range */
  md: 390,
  /** iPhone 14 Pro Max / Plus, large Androids */
  lg: 428,
  /** iPad mini / small tablets (triggers two-column layouts) */
  xl: 768,
} as const;

/** Returns the current screen width and updates on rotation or window resize. */
export function useScreenWidth(): number {
  const [width, setWidth] = useState(() => Dimensions.get('window').width);

  useEffect(() => {
    const sub = Dimensions.addEventListener(
      'change',
      ({ window }: { window: { width: number; height: number } }) => {
        setWidth(window.width);
      }
    );
    return () => sub.remove();
  }, []);

  return width;
}

export interface ResponsiveInfo {
  width: number;
  /** width < BREAKPOINTS.md (< 390 dp) — narrow phones like iPhone SE */
  isSmall: boolean;
  /** BREAKPOINTS.md ≤ width < BREAKPOINTS.lg */
  isMedium: boolean;
  /** BREAKPOINTS.lg ≤ width < BREAKPOINTS.xl */
  isLarge: boolean;
  /** width ≥ BREAKPOINTS.xl — tablets */
  isTablet: boolean;
}

/** Reactive hook that returns layout flags. Re-renders on dimension change. */
export function useResponsive(): ResponsiveInfo {
  const width = useScreenWidth();
  return {
    width,
    isSmall: width < BREAKPOINTS.md,
    isMedium: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
    isLarge: width >= BREAKPOINTS.lg && width < BREAKPOINTS.xl,
    isTablet: width >= BREAKPOINTS.xl,
  };
}

/**
 * Returns the percentage width for one item in an n-of-columns grid.
 *
 * @param n       How many columns this item spans (usually 1)
 * @param columns Total number of columns in the row
 * @param gutter  Gap between columns in dp
 *
 * Example: col(1, 2, 8) → "49%" — one of two columns with an 8dp gap
 */
export function col(n: number, columns: number, gutter: number): DimensionValue {
  if (columns <= 0 || n <= 0) return '100%';
  // Total gutter space = (columns - 1) * gutter
  // Each column = (100% - totalGutter) / columns * n
  // Expressed as a percentage rounded down to avoid overflow
  const totalGutterPct = ((columns - 1) * gutter) / columns;
  const pct = (n / columns) * 100 - totalGutterPct;
  return `${Math.floor(pct)}%` as DimensionValue;
}
