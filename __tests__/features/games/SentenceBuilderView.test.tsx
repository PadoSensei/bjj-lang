import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SentenceBuilderView } from '../../../src/features/games/components/SentenceBuilderView';
import type { SentenceBuilderExercise } from '../../../src/types/games';

const exercise: SentenceBuilderExercise = {
  id: 'sb-test-1',
  type: 'sentence-builder',
  prompt: { pt: 'Como você saúda o Professor?', en: 'How do you greet the Professor?' },
  answerTiles: ['OSS', 'Professor'],
};

function makeProps(overrides: Partial<React.ComponentProps<typeof SentenceBuilderView>> = {}) {
  return {
    exercise,
    bankTiles: ['Professor', 'OSS'],
    placedTiles: [],
    isSubmitted: false,
    isCorrect: null,
    correctSentence: '',
    progressText: 'Frase 1 de 3',
    onPlaceTile: jest.fn(),
    onRemoveTile: jest.fn(),
    onSubmit: jest.fn(),
    onNext: jest.fn(),
    ...overrides,
  };
}

describe('SentenceBuilderView', () => {
  it('renders the prompt text', () => {
    const { getByTestId } = render(<SentenceBuilderView {...makeProps()} />);
    expect(getByTestId('sb-prompt-text').props.children).toBe('Como você saúda o Professor?');
  });

  it('renders progress text', () => {
    const { getByTestId } = render(<SentenceBuilderView {...makeProps()} />);
    expect(getByTestId('sb-progress').props.children).toBe('Frase 1 de 3');
  });

  it('renders bank tiles', () => {
    const { getByTestId } = render(<SentenceBuilderView {...makeProps()} />);
    expect(getByTestId('sb-bank-tile-0')).toBeTruthy();
    expect(getByTestId('sb-bank-tile-1')).toBeTruthy();
  });

  it('calls onPlaceTile when a bank tile is pressed', () => {
    const onPlaceTile = jest.fn();
    const { getByTestId } = render(<SentenceBuilderView {...makeProps({ onPlaceTile })} />);
    fireEvent.press(getByTestId('sb-bank-tile-0'));
    expect(onPlaceTile).toHaveBeenCalledWith('Professor');
  });

  it('renders placed tiles in the tray', () => {
    const { getByTestId } = render(
      <SentenceBuilderView {...makeProps({ placedTiles: ['OSS'] })} />
    );
    expect(getByTestId('sb-placed-tile-0')).toBeTruthy();
  });

  it('calls onRemoveTile when a placed tile is pressed', () => {
    const onRemoveTile = jest.fn();
    const { getByTestId } = render(
      <SentenceBuilderView
        {...makeProps({ placedTiles: ['OSS'], onRemoveTile })}
      />
    );
    fireEvent.press(getByTestId('sb-placed-tile-0'));
    expect(onRemoveTile).toHaveBeenCalledWith(0);
  });

  it('shows the Verificar button when not submitted', () => {
    const { getByTestId } = render(
      <SentenceBuilderView {...makeProps({ placedTiles: ['OSS'] })} />
    );
    expect(getByTestId('sb-submit-btn')).toBeTruthy();
  });

  it('calls onSubmit when Verificar is pressed', () => {
    const onSubmit = jest.fn();
    const { getByTestId } = render(
      <SentenceBuilderView
        {...makeProps({ placedTiles: ['OSS'], onSubmit })}
      />
    );
    fireEvent.press(getByTestId('sb-submit-btn'));
    expect(onSubmit).toHaveBeenCalled();
  });

  it('shows Próxima button after submission', () => {
    const { getByTestId } = render(
      <SentenceBuilderView
        {...makeProps({ isSubmitted: true, isCorrect: true, placedTiles: ['OSS', 'Professor'] })}
      />
    );
    expect(getByTestId('sb-next-btn')).toBeTruthy();
  });

  it('shows correct feedback after a correct submission', () => {
    const { getByTestId } = render(
      <SentenceBuilderView
        {...makeProps({ isSubmitted: true, isCorrect: true, placedTiles: ['OSS', 'Professor'] })}
      />
    );
    expect(getByTestId('sb-feedback-title').props.children).toBe('Correto!');
  });

  it('shows incorrect feedback and the correct sentence after a wrong submission', () => {
    const { getByTestId } = render(
      <SentenceBuilderView
        {...makeProps({
          isSubmitted: true,
          isCorrect: false,
          correctSentence: 'OSS Professor',
          placedTiles: ['Professor', 'OSS'],
        })}
      />
    );
    expect(getByTestId('sb-feedback-title').props.children).toBe('Quase!');
    expect(getByTestId('sb-correct-sentence').props.children).toBe('OSS Professor');
  });

  it('calls onNext when Próxima is pressed', () => {
    const onNext = jest.fn();
    const { getByTestId } = render(
      <SentenceBuilderView
        {...makeProps({ isSubmitted: true, isCorrect: true, placedTiles: ['OSS', 'Professor'], onNext })}
      />
    );
    fireEvent.press(getByTestId('sb-next-btn'));
    expect(onNext).toHaveBeenCalled();
  });
});
