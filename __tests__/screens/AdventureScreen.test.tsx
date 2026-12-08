import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { flushAsync } from '../../test-utils/flushAsync';
import AdventureScreen from '../../app/adventure/[scenarioId]';
import { CourseProvider } from '../../src/context/CourseContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { adventureProgressStorage } from '../../src/services/storage/adventureProgressStorage';

const mockPush = jest.fn();
const mockBack = jest.fn();
let mockParams: { scenarioId: string } = { scenarioId: 'scn-white-first-class' };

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
      <AdventureScreen />
    </CourseProvider>
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  mockParams = { scenarioId: 'scn-white-first-class' };
});

describe('AdventureScreen', () => {
  it('renders the scenario title and first narrative once ready', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });
    expect(getByTestId('adventure-screen')).toBeTruthy();
    expect(getByTestId('adventure-narrative-text')).toBeTruthy();
  });

  it('shows choice buttons for the start node', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });
    // The first scenario starts at "arrive" with two choices
    expect(getByTestId('choice-btn-greet')).toBeTruthy();
    expect(getByTestId('choice-btn-stop')).toBeTruthy();
  });

  it('shows Portuguese feedback after a choice is selected', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-greet'));
      await flushAsync();
    });

    const feedbackText = getByTestId('choice-feedback-text');
    // Feedback should be Portuguese (from the scenario JSON)
    expect(feedbackText.props.children).toContain('OSS');
  });

  it('shows Continuar button after a choice', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-greet'));
      await flushAsync();
    });

    expect(getByTestId('choice-continue-btn')).toBeTruthy();
  });

  it('advances to the next node after pressing Continuar', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-greet'));
      await flushAsync();
    });

    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    // Should now be on the "partner" node with new choices
    expect(getByTestId('choice-btn-ask')).toBeTruthy();
  });

  it('renders the ending screen after reaching a good ending', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    // greet → partner
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-greet'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    // ask → train
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-ask'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    // tap → good-end
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-tap'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    expect(getByTestId('adventure-ending')).toBeTruthy();
    expect(getByTestId('adventure-ending-title').props.children).toContain('Parabéns');
    // Good ending should not show restart button
    expect(() => getByTestId('adventure-restart-btn')).toThrow();
  });

  it('shows restart button on a retry ending', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    // greet → partner
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-greet'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    // ask → train
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-ask'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    // again → retry-end
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-again'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    expect(getByTestId('adventure-ending')).toBeTruthy();
    expect(getByTestId('adventure-restart-btn')).toBeTruthy();
  });

  it('restarts when restart button is pressed', async () => {
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    // Drive to retry ending
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-greet'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-ask'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-btn-again'));
      await flushAsync();
    });
    await act(async () => {
      fireEvent.press(getByTestId('choice-continue-btn'));
      await flushAsync();
    });

    // Press restart
    await act(async () => {
      fireEvent.press(getByTestId('adventure-restart-btn'));
      await flushAsync();
    });

    // Should show choices again (back at start)
    expect(getByTestId('choice-list')).toBeTruthy();
  });

  it('shows not-found view for an unknown scenario', async () => {
    mockParams = { scenarioId: 'nonexistent-scn' };
    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });
    expect(getByTestId('adventure-screen-not-found')).toBeTruthy();
  });

  it('resumes at the saved node after a reload', async () => {
    // Pre-seed progress: learner was at "train" node
    await adventureProgressStorage.saveAdventureProgress({
      'scn-white-first-class': {
        lastNodeId: 'train',
        endingsReached: [],
        completed: false,
        updatedAt: 1000,
      },
    });

    const { getByTestId } = renderScreen();
    await act(async () => { await flushAsync(); });

    // Should be on the "train" node with its choices (tap / again)
    expect(getByTestId('choice-btn-tap')).toBeTruthy();
    expect(getByTestId('choice-btn-again')).toBeTruthy();
  });
});
