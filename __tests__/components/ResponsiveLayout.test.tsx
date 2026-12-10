/**
 * Touch targets and responsive padding (#76 / P2.5-8 audit).
 */
import React from 'react';
import { Dimensions, StyleSheet, Text, type ViewStyle } from 'react-native';
import { render } from '@testing-library/react-native';
import { Button } from '../../src/components/ui/Button';
import { CourseDirectionSelector } from '../../src/components/ui/CourseDirectionSelector';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { spacing } from '../../src/theme/tokens';

const MIN_TOUCH_TARGET = 44;

describe('touch targets are at least 44 x 44 pt', () => {
  it.each(['sm', 'md', 'lg'] as const)('1. Button size "%s"', (size) => {
    const { getByTestId } = render(<Button title="OK" size={size} onPress={() => {}} testID="btn" />);
    const flat = StyleSheet.flatten(getByTestId('btn').props.style);
    expect(flat.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
  });

  it('2. both direction selector options', () => {
    const { getByTestId } = render(<CourseDirectionSelector activeDirection="pt-BR->en" onDirectionChange={() => {}} />);
    ['pt-BR->en', 'en->pt-BR'].forEach((direction) => {
      const flat = StyleSheet.flatten(getByTestId(`course-direction-selector-option-${direction}`).props.style);
      expect(flat.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    });
  });
});

describe('ScreenContainer padding follows the screen width', () => {
  const paddingAt = (width: number) => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width, height: 800, scale: 2, fontScale: 1 });
    const { toJSON } = render(
      <ScreenContainer>
        <Text>content</Text>
      </ScreenContainer>
    );
    const root = toJSON() as unknown as { children: { props: { style: unknown } }[] };
    return StyleSheet.flatten(root.children[0].props.style as ViewStyle)?.paddingHorizontal;
  };

  afterEach(() => jest.restoreAllMocks());

  it('3. narrow phone (320) uses the medium padding', () => {
    expect(paddingAt(320)).toBe(spacing.md);
  });

  it('4. typical phone (390) uses the large padding', () => {
    expect(paddingAt(390)).toBe(spacing.lg);
  });

  it('5. tablet (768) uses the extra-large padding', () => {
    expect(paddingAt(768)).toBe(spacing.xl);
  });
});
