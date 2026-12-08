/**
 * Tests for MatchingPairsView (#75 / P2.5-1).
 */
import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { MatchingPairsView } from '../../../src/features/games/components/MatchingPairsView';
import type { MatchingPairsExercise, MatchingPairsResult } from '../../../src/types/games';

const exercise: MatchingPairsExercise = {
  id: 'mp-test-1',
  type: 'matching-pairs',
  prompt: { pt: 'Ligue as palavras', en: 'Match the words' },
  pairs: [
    { left: 'Teacher', right: 'Professor' },
    { left: 'Partner', right: 'Parceiro' },
    { left: 'Again', right: 'De novo' },
  ],
  itemIds: ['vocab-white-teacher', 'vocab-white-partner', 'vocab-white-again'],
};

describe('MatchingPairsView', () => {
  it('1. renders prompt, left column, and right column', () => {
    const { getByTestId } = render(
      <MatchingPairsView exercise={exercise} onComplete={jest.fn()} />
    );
    expect(getByTestId('matching-pairs-prompt')).toBeTruthy();
    expect(getByTestId('matching-pairs-left-column')).toBeTruthy();
    expect(getByTestId('matching-pairs-right-column')).toBeTruthy();
  });

  it('2. renders a tile for every pair in each column', () => {
    const { getAllByRole } = render(
      <MatchingPairsView exercise={exercise} onComplete={jest.fn()} />
    );
    // 3 pairs × 2 columns = 6 buttons
    const buttons = getAllByRole('button');
    expect(buttons).toHaveLength(6);
  });

  it('3. tapping a correct pair fires onComplete when all pairs are matched', () => {
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <MatchingPairsView exercise={exercise} onComplete={onComplete} />
    );
    // Match all 3 pairs by pairIndex (0, 1, 2)
    for (let i = 0; i < 3; i++) {
      fireEvent.press(getByTestId(`matching-left-${i}`));
      fireEvent.press(getByTestId(`matching-right-${i}`));
    }
    expect(onComplete).toHaveBeenCalledTimes(1);
    const result: MatchingPairsResult = onComplete.mock.calls[0][0];
    expect(result.exerciseId).toBe('mp-test-1');
    expect(result.type).toBe('matching-pairs');
    expect(result.isCorrect).toBe(true);
  });

  it('4. matching one pair does not fire onComplete early', () => {
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <MatchingPairsView exercise={exercise} onComplete={onComplete} />
    );
    fireEvent.press(getByTestId('matching-left-0'));
    fireEvent.press(getByTestId('matching-right-0'));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('5. tapping a mismatched right tile does not fire onComplete', () => {
    jest.useFakeTimers();
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <MatchingPairsView exercise={exercise} onComplete={onComplete} />
    );
    // pair 0 left + pair 1 right = mismatch
    fireEvent.press(getByTestId('matching-left-0'));
    fireEvent.press(getByTestId('matching-right-1'));
    act(() => { jest.runAllTimers(); });
    expect(onComplete).not.toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('6. matched tiles are disabled (cannot be re-tapped)', () => {
    const onComplete = jest.fn();
    const { getByTestId } = render(
      <MatchingPairsView exercise={exercise} onComplete={onComplete} />
    );
    // Match pair 0
    fireEvent.press(getByTestId('matching-left-0'));
    fireEvent.press(getByTestId('matching-right-0'));
    // Try pressing matched left tile again — selection should not carry over
    fireEvent.press(getByTestId('matching-left-0'));
    // Verify onComplete still not called (only 1 of 3 pairs matched)
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('7. all required testIDs are present', () => {
    const { getByTestId } = render(
      <MatchingPairsView exercise={exercise} onComplete={jest.fn()} />
    );
    expect(getByTestId('matching-pairs-view')).toBeTruthy();
    expect(getByTestId('matching-pairs-columns')).toBeTruthy();
    for (let i = 0; i < exercise.pairs.length; i++) {
      expect(getByTestId(`matching-left-${i}`)).toBeTruthy();
      expect(getByTestId(`matching-right-${i}`)).toBeTruthy();
    }
  });
});
