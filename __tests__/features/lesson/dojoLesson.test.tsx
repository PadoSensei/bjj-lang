/**
 * Lesson views in the dojo style (UI-10c, #109).
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { MultipleChoiceView } from '../../../src/features/lesson/components/MultipleChoiceView';
import { LessonCompletionView } from '../../../src/features/lesson/components/LessonCompletionView';
import type { MultipleChoiceExercise, LessonScore } from '../../../src/types/lesson';

const exercise = { id: 'e1', type: 'multiple-choice', correctIndex: 1 } as unknown as MultipleChoiceExercise;
const formatted = { promptText: 'Como se diz "oss"?', optionsText: ['Stop', 'Hello', 'Go'], explanationText: '' } as never;

const renderMc = (selected: number | null, submitted: boolean, onSelect = jest.fn()) =>
  render(
    <MultipleChoiceView
      exercise={exercise}
      formatted={formatted}
      selectedOptionIndex={selected}
      isSubmitted={submitted}
      onSelectOption={onSelect}
      onSubmitAnswer={jest.fn()}
      onNext={jest.fn()}
    />
  );

describe('MultipleChoiceView in the dojo style', () => {
  it('options are at least 52dp tall radios', () => {
    const { getByTestId } = renderMc(null, false);
    [0, 1, 2].forEach((i) => {
      const o = getByTestId(`mc-option-${i}`);
      expect(StyleSheet.flatten(o.props.style).minHeight).toBeGreaterThanOrEqual(52);
      expect(o.props.accessibilityRole).toBe('radio');
    });
  });

  it('reports the tapped option', () => {
    const onSelect = jest.fn();
    const { getByTestId } = renderMc(null, false, onSelect);
    fireEvent.press(getByTestId('mc-option-2'));
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('after a wrong answer, marks the right option ✓ and the pick ✕ in words, not colour alone', () => {
    const { getByTestId } = renderMc(0, true);
    expect(getByTestId('mc-option-1')).toHaveTextContent(/✓/);
    expect(getByTestId('mc-option-0')).toHaveTextContent(/✕/);
    expect(getByTestId('mc-feedback-title')).toHaveTextContent(/✕/);
  });
});

describe('LessonCompletionView in the dojo style', () => {
  it('shows a stamp, the score and both actions', () => {
    const score = { percentage: 80, totalCorrect: 4, totalExercises: 5, gradedCorrect: 3, gradedTotal: 4, recallCorrect: 1, recallTotal: 1 } as unknown as LessonScore;
    const onRetry = jest.fn();
    const { getByTestId } = render(<LessonCompletionView lessonTitle="Aula 1" score={score} onRetry={onRetry} onReturnToCourse={jest.fn()} />);
    expect(getByTestId('completion-stamp')).toBeTruthy();
    expect(getByTestId('score-percentage')).toHaveTextContent('80%');
    fireEvent.press(getByTestId('retry-lesson-btn'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
