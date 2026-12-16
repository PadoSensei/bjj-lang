/**
 * Games in the dojo style (UI-8, #107): state is shown by marks and words, not by colour alone.
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { MatchingPairsView } from '../../../src/features/games/components/MatchingPairsView';
import { SentenceBuilderView } from '../../../src/features/games/components/SentenceBuilderView';
import type { MatchingPairsExercise, SentenceBuilderExercise } from '../../../src/types/games';

const matching: MatchingPairsExercise = {
  id: 'mp-t',
  type: 'matching-pairs',
  prompt: { pt: 'Ligue', en: 'Match' },
  pairs: [
    { left: 'Teacher', right: 'Professor' },
    { left: 'Partner', right: 'Parceiro' },
  ],
  itemIds: [],
};

describe('MatchingPairsView in the dojo style', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('keeps every tile at least 44dp', () => {
    const { getByTestId } = render(<MatchingPairsView exercise={matching} onComplete={jest.fn()} />);
    ['matching-left-0', 'matching-right-1'].forEach((id) => {
      const style = StyleSheet.flatten(getByTestId(id).props.style);
      expect(style.minHeight).toBeGreaterThanOrEqual(44);
      expect(style.minWidth).toBeGreaterThanOrEqual(44);
    });
  });

  it('shows a check mark on matched tiles and a cross on a wrong pair, then clears the cross', () => {
    const { getByTestId, queryAllByText } = render(<MatchingPairsView exercise={matching} onComplete={jest.fn()} />);
    expect(queryAllByText('✓')).toHaveLength(0);

    fireEvent.press(getByTestId('matching-left-0'));
    fireEvent.press(getByTestId('matching-right-1')); // wrong
    expect(queryAllByText('✕')).toHaveLength(2);
    act(() => {
      jest.advanceTimersByTime(700);
    });
    expect(queryAllByText('✕')).toHaveLength(0);

    fireEvent.press(getByTestId('matching-left-0'));
    fireEvent.press(getByTestId('matching-right-0')); // right
    expect(queryAllByText('✓')).toHaveLength(2);
  });

  it('exposes the selected state to screen readers', () => {
    const { getByTestId } = render(<MatchingPairsView exercise={matching} onComplete={jest.fn()} />);
    fireEvent.press(getByTestId('matching-left-1'));
    expect(getByTestId('matching-left-1').props.accessibilityState).toMatchObject({ selected: true });
  });
});

describe('SentenceBuilderView in the dojo style', () => {
  const exercise = {
    id: 'sb-t',
    type: 'sentence-builder',
    prompt: { pt: 'Monte: Olá', en: 'Hello' },
    answerTiles: ['Hello'],
    itemIds: [],
  } as unknown as SentenceBuilderExercise;
  const props = {
    exercise,
    bankTiles: ['Hello', 'Bye'],
    placedTiles: [] as string[],
    isSubmitted: false,
    isCorrect: null as boolean | null,
    correctSentence: 'Hello',
    progressText: '1 de 2',
    onPlaceTile: jest.fn(),
    onRemoveTile: jest.fn(),
    onSubmit: jest.fn(),
    onNext: jest.fn(),
  };

  it('tiles keep a 44dp touch target', () => {
    const { getByTestId } = render(<SentenceBuilderView {...props} placedTiles={['Hello']} />);
    ['sb-bank-tile-0', 'sb-placed-tile-0'].forEach((id) => {
      const style = StyleSheet.flatten(getByTestId(id).props.style);
      expect(style.minHeight).toBeGreaterThanOrEqual(44);
      expect(style.minWidth).toBeGreaterThanOrEqual(44);
    });
  });

  it('correct answer: a check mark with "Correto!"', () => {
    const { getByTestId, getByText } = render(<SentenceBuilderView {...props} placedTiles={['Hello']} isSubmitted isCorrect />);
    expect(getByTestId('sb-feedback-title').props.children).toBe('Correto!');
    expect(getByText('✓')).toBeTruthy();
  });

  it('wrong answer: a cross, "Quase!" and the right sentence', () => {
    const { getByTestId, getByText } = render(<SentenceBuilderView {...props} placedTiles={['Bye']} isSubmitted isCorrect={false} />);
    expect(getByTestId('sb-feedback-title').props.children).toBe('Quase!');
    expect(getByText('✕')).toBeTruthy();
    expect(getByTestId('sb-correct-sentence').props.children).toBe('Hello');
  });
});
