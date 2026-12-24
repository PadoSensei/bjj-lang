import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CheckpointScreen from '../../app/checkpoint/[level]';
import { CourseProvider } from '../../src/context/CourseContext';
import { buildCheckpoint } from '../../src/features/checkpoint/checkpoint';
import { listExercises } from '../../src/content/registry';
import { loadTargets } from '../../src/content/targets';

const mockPush = jest.fn();
const mockBack = jest.fn();
let mockParams: { level: string } = { level: 'pre-a1' };

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: mockBack, canGoBack: () => true }),
  useLocalSearchParams: () => mockParams,
}));

const renderScreen = () =>
  render(
    <CourseProvider
      initialDirection="pt-BR->en"
      initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
      initialReviewRecords={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
    >
      <CheckpointScreen />
    </CourseProvider>
  );

const checkpoint = () => buildCheckpoint('pre-A1', loadTargets(), listExercises());

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  mockParams = { level: 'pre-a1' };
});

describe('CheckpointScreen', () => {
  it('shows a not-found card for an unknown level', () => {
    mockParams = { level: 'z9' };
    expect(renderScreen().getByTestId('checkpoint-not-found')).toBeTruthy();
  });

  it('starts on the first question with a progress count', () => {
    const { getByTestId, getByText } = renderScreen();
    expect(getByTestId('checkpoint-screen')).toBeTruthy();
    expect(getByTestId('multiple-choice-view')).toBeTruthy();
    expect(getByText(`1/${checkpoint().questions.length}`)).toBeTruthy();
  });

  it('answers every question right and shows all can-dos as solid', () => {
    const cp = checkpoint();
    const { getByTestId, queryByTestId } = renderScreen();
    for (const q of cp.questions) {
      fireEvent.press(getByTestId(`mc-option-${q.exercise.correctIndex}`));
      fireEvent.press(getByTestId('mc-check-btn'));
      fireEvent.press(getByTestId('mc-continue-btn'));
    }
    expect(getByTestId('checkpoint-result')).toBeTruthy();
    expect(getByTestId('checkpoint-score').props.children.join('')).toBe('100%');
    expect(queryByTestId('checkpoint-stamp')).toBeTruthy();
    for (const q of cp.questions) {
      expect(getByTestId(`checkpoint-status-${q.canDoId}`).props.children).toBe('✓ Firme');
    }
  });

  it('marks a wrong answer as needing practice and the rest as solid', () => {
    const cp = checkpoint();
    const { getByTestId, queryByTestId } = renderScreen();
    cp.questions.forEach((q, i) => {
      const wrong = (q.exercise.correctIndex + 1) % q.exercise.options.length;
      fireEvent.press(getByTestId(`mc-option-${i === 0 ? wrong : q.exercise.correctIndex}`));
      fireEvent.press(getByTestId('mc-check-btn'));
      fireEvent.press(getByTestId('mc-continue-btn'));
    });
    expect(getByTestId(`checkpoint-status-${cp.questions[0].canDoId}`).props.children).toBe('✕ Precisa praticar');
    expect(getByTestId(`checkpoint-status-${cp.questions[1].canDoId}`).props.children).toBe('✓ Firme');
    expect(queryByTestId('checkpoint-stamp')).toBeNull();
  });

  it('runs again from the first question after Refazer', () => {
    const cp = checkpoint();
    const { getByTestId, getByText } = renderScreen();
    for (const q of cp.questions) {
      fireEvent.press(getByTestId(`mc-option-${q.exercise.correctIndex}`));
      fireEvent.press(getByTestId('mc-check-btn'));
      fireEvent.press(getByTestId('mc-continue-btn'));
    }
    fireEvent.press(getByTestId('checkpoint-retry-btn'));
    expect(getByTestId('checkpoint-screen')).toBeTruthy();
    expect(getByText(`1/${cp.questions.length}`)).toBeTruthy();
  });

  it('closes back to the course', () => {
    const { getByTestId } = renderScreen();
    fireEvent.press(getByTestId('lesson-close-btn'));
    expect(mockBack).toHaveBeenCalled();
  });
});
