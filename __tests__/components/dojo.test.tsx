/**
 * Dojo base components (UI-4). They sit beside the older src/components/ui set
 * until the screens move over, so existing screens keep their look.
 */
import React from 'react';
import { Dimensions, StyleSheet, Text, type ViewStyle } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { BeltBadge, Button, Card, ProgressBar, ScreenContainer, Stamp } from '../../src/components/dojo';
import { BUTTON_MIN_HEIGHT, buttonClassName, buttonTextClassName } from '../../src/components/dojo/Button';
import { normalizeProgress } from '../../src/components/dojo/ProgressBar';
import { screenPadding } from '../../src/components/dojo/ScreenContainer';
import { spacing } from '../../src/theme/tokens';

describe('dojo Button', () => {
  it.each(['sm', 'md', 'lg'] as const)('size "%s" has a touch target of at least 44dp', (size) => {
    const { getByTestId } = render(<Button title="Começar" size={size} testID="btn" />);
    expect(StyleSheet.flatten(getByTestId('btn').props.style).minHeight).toBeGreaterThanOrEqual(44);
    expect(BUTTON_MIN_HEIGHT[size]).toBeGreaterThanOrEqual(44);
  });

  it('calls onPress, and not when disabled or loading', () => {
    const onPress = jest.fn();
    const { getByTestId, rerender } = render(<Button title="Praticar" onPress={onPress} testID="btn" />);
    fireEvent.press(getByTestId('btn'));
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(<Button title="Praticar" onPress={onPress} testID="btn" disabled />);
    fireEvent.press(getByTestId('btn'));
    rerender(<Button title="Praticar" onPress={onPress} testID="btn" loading />);
    fireEvent.press(getByTestId('btn'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('exposes button accessibility state, and shows a spinner while loading', () => {
    const { getByTestId, queryByText } = render(<Button title="Aventura" loading testID="btn" />);
    expect(getByTestId('btn').props.accessibilityRole).toBe('button');
    expect(getByTestId('btn').props.accessibilityState).toEqual({ disabled: true, busy: true });
    expect(getByTestId('btn-loading')).toBeTruthy();
    expect(queryByText('Aventura')).toBeNull();
  });

  it('builds distinct classes per variant and dims a disabled button', () => {
    expect(buttonClassName('primary', 'md', false)).toContain('bg-ink');
    expect(buttonClassName('secondary', 'md', false)).toContain('border-ink');
    expect(buttonClassName('quiet', 'md', false)).toContain('bg-transparent');
    expect(buttonClassName('primary', 'md', true)).toContain('opacity-50');
    expect(buttonTextClassName('primary', 'md')).toContain('text-paper');
    expect(buttonTextClassName('secondary', 'md')).toContain('text-ink');
  });
});

describe('dojo Card', () => {
  it('renders children, and is a button only when it has onPress', () => {
    const onPress = jest.fn();
    const { getByTestId, getByText, rerender } = render(
      <Card testID="card">
        <Text>Cumprimentos</Text>
      </Card>
    );
    expect(getByText('Cumprimentos')).toBeTruthy();
    expect(getByTestId('card').props.accessibilityRole).toBeUndefined();

    rerender(
      <Card testID="card" onPress={onPress} accessibilityLabel="Abrir">
        <Text>Cumprimentos</Text>
      </Card>
    );
    fireEvent.press(getByTestId('card'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(getByTestId('card').props.accessibilityRole).toBe('button');
  });
});

describe('dojo ProgressBar', () => {
  it('normalises 0 to 1 and 0 to 100 values and clamps', () => {
    expect(normalizeProgress(0.375)).toBe(0.375);
    expect(normalizeProgress(50)).toBe(0.5);
    expect(normalizeProgress(-1)).toBe(0);
    expect(normalizeProgress(250)).toBe(1);
  });

  it('keeps the older testIDs, width and progressbar accessibility value', () => {
    const { getByTestId, getByText } = render(<ProgressBar progress={0.5} showPercentage />);
    expect(StyleSheet.flatten(getByTestId('progress-bar-fill').props.style).width).toBe('50%');
    expect(getByText('50%')).toBeTruthy();
    expect(getByTestId('progress-bar').findByProps({ accessibilityRole: 'progressbar' }).props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 50,
    });
  });
});

describe('dojo Stamp and BeltBadge', () => {
  it('Stamp is announced with the label it is given', () => {
    const { getByLabelText } = render(<Stamp accessibilityLabel="Aula concluída" />);
    expect(getByLabelText('Aula concluída')).toBeTruthy();
  });

  it('BeltBadge shows the belt label and keeps the real belt colour', () => {
    const { getByTestId, getByText } = render(<BeltBadge belt="blue" />);
    expect(getByText('Blue Belt')).toBeTruthy();
    expect(StyleSheet.flatten(getByTestId('belt-badge').props.style).backgroundColor).toBe('#2563EB');
  });
});

describe('dojo ScreenContainer', () => {
  afterEach(() => jest.restoreAllMocks());

  it.each([
    [320, spacing.md],
    [390, spacing.lg],
    [768, spacing.xl],
  ])('width %i uses padding %i', (width, expected) => {
    expect(screenPadding(width)).toBe(expected);
    jest.spyOn(Dimensions, 'get').mockReturnValue({ width, height: 800, scale: 2, fontScale: 1 });
    const { toJSON } = render(
      <ScreenContainer>
        <Text>conteúdo</Text>
      </ScreenContainer>
    );
    const root = toJSON() as unknown as { children: { props: { style: unknown } }[] };
    expect(StyleSheet.flatten(root.children[0].props.style as ViewStyle)?.paddingHorizontal).toBe(expected);
  });
});
