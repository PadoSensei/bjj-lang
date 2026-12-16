/**
 * HomeScreen White Belt path: one card per content pack (#82 / P2.5-7).
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from '../../app/index';
import { CourseProvider } from '../../src/context/CourseContext';
import { ENCOUNTER_STORAGE_KEY } from '../../src/services/storage/encounterStorage';
import { getWhiteBeltPath } from '../../src/features/hub/whiteBeltPath';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));

const PACK_IDS = [
  'white-first-class',
  'white-greetings',
  'white-numbers',
  'white-body',
  'white-actions',
  'white-communication',
];

const renderHome = () =>
  render(
    <CourseProvider initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}>
      <HomeScreen />
    </CourseProvider>
  );

// Without initial props the provider loads progress and encounters from storage.
const renderHomeFromStorage = () =>
  render(
    <CourseProvider>
      <HomeScreen />
    </CourseProvider>
  );

describe('HomeScreen — White Belt path (#82)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('1. shows the path title and six pack cards in order', () => {
    const { getByTestId, getAllByTestId } = renderHome();
    expect(getByTestId('hub-path-title').props.children).toBe('Trilha da Faixa Branca');
    const cards = getAllByTestId(/^path-pack-(white-[a-z-]+)$/);
    expect(cards.map((c) => c.props.testID.replace('path-pack-', ''))).toEqual(PACK_IDS);
  });

  it('2. each card shows its Portuguese title and 0 words seen at first', () => {
    const { getByTestId } = renderHome();
    expect(getByTestId('path-pack-title-white-greetings').props.children).toBe('Cumprimentos');
    expect(getByTestId('path-pack-progress-white-greetings').props.children).toBe('0 de 8 termos vistos');
    expect(getByTestId('path-pack-progress-white-first-class').props.children).toBe('0 de 4 termos vistos');
  });

  it('3. every card starts with "Começar" when nothing has been met', () => {
    const { getByTestId } = renderHome();
    PACK_IDS.forEach((id) => {
      expect(getByTestId(`path-pack-start-${id}`)).toHaveTextContent('Começar');
    });
  });

  it('4. the three buttons open the pack story, games set and adventure', () => {
    const { getByTestId } = renderHome();
    fireEvent.press(getByTestId('path-pack-start-white-body'));
    expect(mockPush).toHaveBeenLastCalledWith('/read/story-white-body');
    fireEvent.press(getByTestId('path-pack-play-white-body'));
    expect(mockPush).toHaveBeenLastCalledWith('/play/games-white-body');
    fireEvent.press(getByTestId('path-pack-adventure-white-body'));
    expect(mockPush).toHaveBeenLastCalledWith('/adventure/scn-white-body');
  });

  it('5. the first pack keeps its existing games set', () => {
    const { getByTestId } = renderHome();
    fireEvent.press(getByTestId('path-pack-play-white-first-class'));
    expect(mockPush).toHaveBeenLastCalledWith('/play/games-white-belt-1');
  });

  it('6. a pack whose words were all met shows "Revisar"; the others stay "Começar"', async () => {
    const greetings = getWhiteBeltPath().find((p) => p.packId === 'white-greetings')!;
    const stored = Object.fromEntries(
      greetings.wordIds.map((id) => [id, { firstSeenAt: 1, sources: ['reader'], lookups: 1 }])
    );
    await AsyncStorage.setItem(ENCOUNTER_STORAGE_KEY, JSON.stringify(stored));

    const { getByTestId } = renderHomeFromStorage();
    await waitFor(() =>
      expect(getByTestId('path-pack-start-white-greetings')).toHaveTextContent('Revisar')
    );
    expect(getByTestId('path-pack-progress-white-greetings').props.children).toBe('8 de 8 termos vistos');
    expect(getByTestId('path-pack-start-white-numbers')).toHaveTextContent('Começar');
  });

  it('7. partial progress is counted word by word', async () => {
    const body = getWhiteBeltPath().find((p) => p.packId === 'white-body')!;
    const stored = Object.fromEntries(
      body.wordIds.slice(0, 2).map((id) => [id, { firstSeenAt: 1, sources: ['game'], lookups: 1 }])
    );
    await AsyncStorage.setItem(ENCOUNTER_STORAGE_KEY, JSON.stringify(stored));

    const { getByTestId } = renderHomeFromStorage();
    await waitFor(() =>
      expect(getByTestId('path-pack-progress-white-body').props.children).toBe('2 de 6 termos vistos')
    );
    expect(getByTestId('path-pack-start-white-body')).toHaveTextContent('Começar');
  });

  it('8. a finished pack gets a "Pacote concluído" stamp; unfinished packs do not (UI-5)', async () => {
    const greetings = getWhiteBeltPath().find((p) => p.packId === 'white-greetings')!;
    const stored = Object.fromEntries(
      greetings.wordIds.map((id) => [id, { firstSeenAt: 1, sources: ['reader'], lookups: 1 }])
    );
    await AsyncStorage.setItem(ENCOUNTER_STORAGE_KEY, JSON.stringify(stored));

    const { getByTestId, queryByTestId } = renderHomeFromStorage();
    await waitFor(() => expect(getByTestId('path-pack-stamp-white-greetings')).toBeTruthy());
    expect(getByTestId('path-pack-stamp-white-greetings').props.accessibilityLabel).toBe('Pacote concluído');
    expect(queryByTestId('path-pack-stamp-white-numbers')).toBeNull();
  });

  it('9. every card is numbered 01 to 06 and has a thin progress line (UI-5)', () => {
    const { getByText, getByTestId } = renderHome();
    ['01', '02', '03', '04', '05', '06'].forEach((n) => expect(getByText(n)).toBeTruthy());
    PACK_IDS.forEach((id) => expect(getByTestId(`path-pack-bar-${id}-fill`)).toBeTruthy());
  });

  it('10. the four mode tiles fill the row in two equal columns (UI-6)', () => {
    const { getByTestId } = renderHome();
    ['reader', 'games', 'adventure', 'review'].forEach((id) => {
      const style = StyleSheet.flatten(getByTestId(`hub-tile-${id}`).props.style);
      expect(style.flexBasis).toBe('48%');
      expect(style.flexGrow).toBe(1);
    });
  });
});
