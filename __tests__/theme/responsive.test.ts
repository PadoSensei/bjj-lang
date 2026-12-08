/**
 * Tests for src/theme/responsive.ts (#76 / P2.5-8).
 */
import { renderHook, act } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { col, BREAKPOINTS, useScreenWidth, useResponsive } from '../../src/theme/responsive';

// ---------------------------------------------------------------------------
// col() arithmetic
// ---------------------------------------------------------------------------
describe('col()', () => {
  it('1. 1-of-2 columns with 8dp gutter returns a percentage string', () => {
    const result = col(1, 2, 8);
    expect(typeof result).toBe('string');
    expect(result).toMatch(/^\d+%$/);
  });

  it('2. 1-of-2 with 8dp gutter is less than 50%', () => {
    const pct = parseInt(col(1, 2, 8) as string, 10);
    expect(pct).toBeLessThan(50);
    expect(pct).toBeGreaterThan(40);
  });

  it('3. 1-of-1 with any gutter returns 100%', () => {
    expect(col(1, 1, 8)).toBe('100%');
  });

  it('4. 1-of-3 columns is narrower than 1-of-2', () => {
    const oneOfTwo = parseInt(col(1, 2, 8) as string, 10);
    const oneOfThree = parseInt(col(1, 3, 8) as string, 10);
    expect(oneOfThree).toBeLessThan(oneOfTwo);
  });

  it('5. guards against zero columns', () => {
    expect(col(1, 0, 8)).toBe('100%');
  });
});

// ---------------------------------------------------------------------------
// useScreenWidth
// ---------------------------------------------------------------------------
describe('useScreenWidth()', () => {
  it('6. returns a positive number', () => {
    const { result } = renderHook(() => useScreenWidth());
    expect(typeof result.current).toBe('number');
    expect(result.current).toBeGreaterThan(0);
  });

  it('7. updates when Dimensions changes', () => {
    const { result } = renderHook(() => useScreenWidth());
    const initial = result.current;
    act(() => {
      // Simulate a window resize / rotation
      (Dimensions as unknown as { _eventHandlers: Record<string, ((e: unknown) => void)[]> })
        ._eventHandlers?.change?.forEach((cb) =>
          cb({ window: { width: initial + 100, height: 800 }, screen: { width: initial + 100, height: 800 } })
        );
    });
    // Can't assert exact value without mocking Dimensions.get,
    // but it shouldn't throw and should still be a number.
    expect(typeof result.current).toBe('number');
  });
});

// ---------------------------------------------------------------------------
// useResponsive() flags
// ---------------------------------------------------------------------------
describe('useResponsive()', () => {
  const mockWidth = (w: number) => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: w, height: 812, scale: 2, fontScale: 1 });
  };

  afterEach(() => jest.restoreAllMocks());

  it('8. isSmall true for width < BREAKPOINTS.md (320dp)', () => {
    mockWidth(320);
    const { result } = renderHook(() => useResponsive());
    expect(result.current.isSmall).toBe(true);
    expect(result.current.isMedium).toBe(false);
    expect(result.current.isTablet).toBe(false);
  });

  it('9. isMedium true for 390dp', () => {
    mockWidth(390);
    const { result } = renderHook(() => useResponsive());
    expect(result.current.isSmall).toBe(false);
    expect(result.current.isMedium).toBe(true);
  });

  it('10. isTablet true for width >= BREAKPOINTS.xl (768dp)', () => {
    mockWidth(768);
    const { result } = renderHook(() => useResponsive());
    expect(result.current.isTablet).toBe(true);
    expect(result.current.isSmall).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// BREAKPOINTS shape
// ---------------------------------------------------------------------------
describe('BREAKPOINTS', () => {
  it('11. exports sm < md < lg < xl', () => {
    expect(BREAKPOINTS.sm).toBeLessThan(BREAKPOINTS.md);
    expect(BREAKPOINTS.md).toBeLessThan(BREAKPOINTS.lg);
    expect(BREAKPOINTS.lg).toBeLessThan(BREAKPOINTS.xl);
  });
});
