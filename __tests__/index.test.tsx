import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../app/index';
import { CourseProvider } from '../src/context/CourseContext';

// Mock expo-router
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe('HomeScreen — White Belt hub (#45)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders app title and belt badge', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('app-title').props.children).toBe('BJJ_Lang');
    expect(getByTestId('hub-belt-badge')).toBeTruthy();
  });

  it('renders four mode tiles', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('hub-tile-reader')).toBeTruthy();
    expect(getByTestId('hub-tile-games')).toBeTruthy();
    expect(getByTestId('hub-tile-adventure')).toBeTruthy();
    expect(getByTestId('hub-tile-review')).toBeTruthy();
  });

  it('shows Portuguese tile labels', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('hub-tile-reader-label').props.children).toBe('Ler');
    expect(getByTestId('hub-tile-games-label').props.children).toBe('Praticar');
    expect(getByTestId('hub-tile-adventure-label').props.children).toBe('Aventura');
    expect(getByTestId('hub-tile-review-label').props.children).toBe('Revisar');
  });

  it('tapping reader tile navigates to reader', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    fireEvent.press(getByTestId('hub-tile-reader'));
    expect(mockPush).toHaveBeenCalledWith('/read/story-white-first-class');
  });

  it('tapping games tile navigates to play screen', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    fireEvent.press(getByTestId('hub-tile-games'));
    expect(mockPush).toHaveBeenCalledWith('/play/games-white-belt-1');
  });

  it('tapping adventure tile navigates to adventure screen', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    fireEvent.press(getByTestId('hub-tile-adventure'));
    expect(mockPush).toHaveBeenCalledWith('/adventure/scn-white-first-class');
  });

  it('tapping review tile navigates to /review', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    fireEvent.press(getByTestId('hub-tile-review'));
    expect(mockPush).toHaveBeenCalledWith('/review');
  });

  it('shows due-count badge on review tile when items are due', () => {
    const { getByTestId } = render(
      <CourseProvider
        initialDirection="pt-BR->en"
        initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
        initialReviewRecords={{
          'pt-BR->en': [
            {
              id: 'r1',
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
        }}
      >
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('hub-tile-review-badge')).toBeTruthy();
  });

  it('no due-count badge on review tile when nothing is due', () => {
    const { queryByTestId } = render(
      <CourseProvider
        initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
        initialReviewRecords={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
      >
        <HomeScreen />
      </CourseProvider>
    );

    expect(queryByTestId('hub-tile-review-badge')).toBeNull();
  });

  it('renders only white-belt units (purple units are hidden)', () => {
    const { queryByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    // White unit visible
    expect(queryByTestId('unit-card-unit-1-en')).toBeTruthy();
    // Purple unit hidden
    expect(queryByTestId('unit-card-unit-3-en')).toBeNull();
  });

  it('lesson button says "Começar" before completion', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    // "Começar" button is the title prop of the Button
    expect(getByTestId('start-lesson-btn-lesson-1-1').props.accessibilityLabel).toContain('Começar');
  });

  it('lesson button says "Revisar" after completion', () => {
    const { getByTestId } = render(
      <CourseProvider
        initialCompletedLessons={{ 'pt-BR->en': ['lesson-1-1'], 'en->pt-BR': [] }}
      >
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('start-lesson-btn-lesson-1-1').props.accessibilityLabel).toContain('Revisar');
  });

  it('tapping lesson start button navigates to lesson screen', () => {
    const { getByTestId } = render(
      <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
        <HomeScreen />
      </CourseProvider>
    );

    fireEvent.press(getByTestId('start-lesson-btn-lesson-1-1'));
    expect(mockPush).toHaveBeenCalledWith('/lesson/lesson-1-1');
  });

  it('progress persists across the lesson section (unit-progress-text)', () => {
    const { getByTestId } = render(
      <CourseProvider
        initialCompletedLessons={{ 'pt-BR->en': ['lesson-1-1'], 'en->pt-BR': [] }}
      >
        <HomeScreen />
      </CourseProvider>
    );

    expect(getByTestId('unit-progress-text-unit-1-en').props.children).toContain('1 de 3');
  });
});
