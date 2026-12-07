import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { flushAsync } from '../../test-utils/flushAsync';
import PlayScreen from '../../app/play/[exerciseSetId]';
import { CourseProvider } from '../../src/context/CourseContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const mockPush = jest.fn();
const mockBack = jest.fn();
let mockParams: { exerciseSetId: string } = { exerciseSetId: 'games-white-belt-1' };

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    canGoBack: () => true,
  }),
  useLocalSearchParams: () => mockParams,
}));

function renderScreen() {
  return render(
    <CourseProvider
      initialDirection="pt-BR->en"
      initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
      initialReviewRecords={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
    >
      <PlayScreen />
    </CourseProvider>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('PlayScreen', () => {
  it('renders the sentence builder view for a valid set', () => {
    const { getByTestId } = renderScreen();
    expect(getByTestId('play-screen')).toBeTruthy();
    expect(getByTestId('sentence-builder-view')).toBeTruthy();
  });

  it('renders not-found view for an unknown set', () => {
    mockParams = { exerciseSetId: 'nonexistent-set' };
    const { getByTestId } = renderScreen();
    expect(getByTestId('play-screen-not-found')).toBeTruthy();
    mockParams = { exerciseSetId: 'games-white-belt-1' };
  });

  it('shows the first prompt', () => {
    const { getByTestId } = renderScreen();
    // The first exercise prompt should be visible
    expect(getByTestId('sb-prompt-text')).toBeTruthy();
  });

  it('places a tile and submits, then advances on Próxima', async () => {
    const { getByTestId, queryByTestId } = renderScreen();

    // Place tile from bank slot 0
    const bankTile0 = getByTestId('sb-bank-tile-0');
    fireEvent.press(bankTile0);

    // Verificar should now be enabled
    const submitBtn = getByTestId('sb-submit-btn');
    await act(async () => {
      fireEvent.press(submitBtn);
      await flushAsync();
    });

    // Feedback should appear
    expect(getByTestId('sb-feedback')).toBeTruthy();

    // Press Próxima
    fireEvent.press(getByTestId('sb-next-btn'));
    // Should still be on play-screen (more exercises to go)
    expect(queryByTestId('play-screen') ?? queryByTestId('play-screen-completion')).toBeTruthy();
  });
});
