/**
 * HomeScreen review-queue integration — adapted for P2-5 hub.
 *
 * The review queue card was removed from Home in #45. The review tile
 * now shows a badge (count) when items are due, and navigates to /review.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../../app/index';
import { CourseProvider } from '../../src/context/CourseContext';
import { DirectionReviewMap } from '../../src/types/review';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: jest.fn(),
  }),
}));

describe('HomeScreen review tile integration (#45)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test('review tile shows no badge when nothing is due', () => {
    const { getByTestId, queryByTestId } = render(
      <CourseProvider
        initialDirection="pt-BR->en"
        initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
        initialReviewRecords={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
      >
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('hub-tile-review')).toBeTruthy();
    expect(queryByTestId('hub-tile-review-badge')).toBeNull();
  });

  test('review tile shows badge count and navigates to /review when items are due', () => {
    const initialReviews: DirectionReviewMap = {
      'pt-BR->en': [
        {
          id: 'vocab-1',
          vocabId: 'vocab-1-1-1',
          lessonId: 'lesson-1-1',
          direction: 'pt-BR->en',
          addedAt: 1000,
          lastReviewedAt: null,
          dueAt: 1000,
          reviewCount: 0,
          rememberedCount: 0,
          needsPracticeCount: 0,
        },
      ],
      'en->pt-BR': [],
    };

    const { getByTestId } = render(
      <CourseProvider
        initialDirection="pt-BR->en"
        initialCompletedLessons={{ 'pt-BR->en': ['lesson-1-1'], 'en->pt-BR': [] }}
        initialReviewRecords={initialReviews}
      >
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('hub-tile-review-badge')).toBeTruthy();

    fireEvent.press(getByTestId('hub-tile-review'));
    expect(mockPush).toHaveBeenCalledWith('/review');
  });
});
