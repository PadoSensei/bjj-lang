import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { flushAsync } from '../../test-utils/flushAsync';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { progressStorage } from '../../src/services/storage/progressStorage';
import { reviewStorage } from '../../src/services/storage/reviewStorage';
import LessonScreen from '../../app/lesson/[id]';
import { CourseProvider } from '../../src/context/CourseContext';
import { getPortugueseHelp } from '../../src/content/registry';
import { MOCK_LESSONS } from '../../src/data/mockLessons';

const mockPush = jest.fn();
const mockBack = jest.fn();
let mockParams = { id: 'lesson-1-1' };

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    canGoBack: () => true,
  }),
  useLocalSearchParams: () => mockParams,
}));

describe('LessonScreen Integration', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    mockParams = { id: 'lesson-1-1' };
  });

  it('renders lesson not found screen for invalid lesson ID', () => {
    mockParams = { id: 'invalid-id-xyz' };

    const { getByTestId, getByText } = render(
      <CourseProvider
        initialDirection="en->pt-BR"
        initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
      >
        <LessonScreen />
      </CourseProvider>
    );

    expect(getByTestId('lesson-not-found-view')).toBeTruthy();
    expect(getByText('Aula desconhecida')).toBeTruthy();

    fireEvent.press(getByTestId('not-found-back-btn'));
    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('navigates through vocabulary, multiple choice, translation recall, and completion screen', async () => {
    const { getByTestId, getByText } = render(
      <CourseProvider
        initialDirection="pt-BR->en"
        initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
      >
        <LessonScreen />
      </CourseProvider>
    );

    // 1. Vocabulary View
    expect(getByTestId('vocabulary-view')).toBeTruthy();
    expect(getByText('Vocabulário')).toBeTruthy();

    fireEvent.press(getByTestId('start-exercises-btn'));

    // 2. Exercise 1: Multiple Choice
    expect(getByTestId('multiple-choice-view')).toBeTruthy();
    expect(getByTestId('lesson-step-text').children.join('')).toContain('Exercício 1 de 3');

    // Select Option A and Check Answer
    fireEvent.press(getByTestId('mc-option-0'));
    fireEvent.press(getByTestId('mc-check-btn'));

    expect(getByTestId('mc-feedback-card')).toBeTruthy();
    expect(getByText('✓ Correto!')).toBeTruthy();

    fireEvent.press(getByTestId('mc-continue-btn'));

    // 3. Exercise 2: Translation Recall
    expect(getByTestId('translation-recall-view')).toBeTruthy();
    expect(getByTestId('lesson-step-text').children.join('')).toContain('Exercício 2 de 3');

    // Reveal answer and rate as I Got It Right
    fireEvent.press(getByTestId('show-answer-btn'));
    expect(getByTestId('revealed-answer-card')).toBeTruthy();

    fireEvent.press(getByTestId('rate-correct-btn'));
    expect(getByTestId('recorded-rating-text')).toBeTruthy();

    fireEvent.press(getByTestId('recall-continue-btn'));

    // 4. Exercise 3: Multiple Choice
    expect(getByTestId('multiple-choice-view')).toBeTruthy();
    expect(getByTestId('lesson-step-text').children.join('')).toContain('Exercício 3 de 3');

    fireEvent.press(getByTestId('mc-option-1'));
    fireEvent.press(getByTestId('mc-check-btn'));
    fireEvent.press(getByTestId('mc-continue-btn'));

    // 5. Lesson Completion View
    expect(getByTestId('lesson-completion-view')).toBeTruthy();
    expect(getByTestId('score-percentage')).toBeTruthy();

    // Completion is saved in the background: let it finish, so no update lands after the test.
    await flushAsync();
    const progress = await progressStorage.loadCompletedLessons();
    expect(progress['pt-BR->en']).toContain('lesson-1-1');
    const decks = await reviewStorage.loadReviewRecords();
    expect(decks['pt-BR->en']).toHaveLength(3);
    expect(decks['en->pt-BR']).toHaveLength(3);

    // Test Retry Lesson
    fireEvent.press(getByTestId('retry-lesson-btn'));
    expect(getByTestId('vocabulary-view')).toBeTruthy();

    // Test Close Header Button
    fireEvent.press(getByTestId('lesson-close-btn'));
    expect(mockBack).toHaveBeenCalled();
  });

  describe('explanations are Portuguese in both decks (P2-10)', () => {
    const lesson = MOCK_LESSONS['lesson-1-1'];

    it.each(['pt-BR->en', 'en->pt-BR'] as const)('%s: every vocabulary card explains in Portuguese', (direction) => {
      const { getByTestId } = render(
        <CourseProvider initialDirection={direction} initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
          <LessonScreen />
        </CourseProvider>
      );
      lesson.vocabulary.forEach((item, idx) => {
        const expected = getPortugueseHelp(item.id);
        expect(expected).toBeTruthy();
        expect(getByTestId(`vocab-card-${idx}-context-text`).props.children).toBe(expected);
        expect(getByTestId(`vocab-card-${idx}-context-text`).props.children).not.toBe(item.context?.en);
      });
    });
  });
});
