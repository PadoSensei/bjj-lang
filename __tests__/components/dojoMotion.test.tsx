/**
 * Motion in the dojo style (UI-12, #111): short, quiet, and off when the system asks for less motion.
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { ProgressBar, Stamp } from '../../src/components/dojo';
import { MOTION } from '../../src/components/dojo/motion';

const reanimated = jest.requireMock('react-native-reanimated') as { __setReducedMotion: (value: boolean) => void };

afterEach(() => reanimated.__setReducedMotion(false));

describe('motion budget', () => {
  it('keeps every animation under 300 ms', () => {
    Object.values(MOTION).forEach((ms) => expect(ms).toBeLessThan(300));
  });
});

describe('Stamp motion', () => {
  it('lands at rest: full size and fully visible', () => {
    const { getByTestId } = render(<Stamp accessibilityLabel="Concluído" />);
    const style = StyleSheet.flatten(getByTestId('stamp').props.style);
    expect(style.opacity).toBe(1);
    expect(style.transform).toEqual([{ scale: 1 }]);
  });

  it('with reduced motion it is at rest from the first frame', () => {
    reanimated.__setReducedMotion(true);
    const { getByTestId } = render(<Stamp accessibilityLabel="Concluído" />);
    const style = StyleSheet.flatten(getByTestId('stamp').props.style);
    expect(style.opacity).toBe(1);
    expect(style.transform).toEqual([{ scale: 1 }]);
  });

  it('keeps its accessible label while animating', () => {
    const { getByLabelText } = render(<Stamp accessibilityLabel="Concluído" />);
    expect(getByLabelText('Concluído')).toBeTruthy();
  });
});

describe('ProgressBar motion', () => {
  it('shows its value on the first render without animating up from zero', () => {
    const { getByTestId } = render(<ProgressBar progress={0.5} />);
    expect(StyleSheet.flatten(getByTestId('progress-bar-fill').props.style).width).toBe('50%');
  });

  it('shows the new value after a change, with or without reduced motion', () => {
    [false, true].forEach((reduce) => {
      reanimated.__setReducedMotion(reduce);
      const { getByTestId, rerender } = render(<ProgressBar progress={0.2} />);
      rerender(<ProgressBar progress={0.8} />);
      expect(StyleSheet.flatten(getByTestId('progress-bar-fill').props.style).width).toBe('80%');
    });
  });
});
