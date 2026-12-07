import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { flushAsync } from '../../test-utils/flushAsync';
import ReaderScreen from '../../app/read/[storyId]';
import { CourseProvider } from '../../src/context/CourseContext';
import { getStory, getPortugueseHelp } from '../../src/content/registry';
import { readerProgressStorage, READER_PROGRESS_STORAGE_KEY } from '../../src/services/storage/readerProgressStorage';
import { encounterStorage } from '../../src/services/storage/encounterStorage';
import { reviewStorage } from '../../src/services/storage/reviewStorage';

const STORY_ID = 'story-white-first-class';
let mockStoryId = STORY_ID;
const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ storyId: mockStoryId }),
  useRouter: () => ({ push: jest.fn(), back: mockBack, canGoBack: () => true }),
}));

/** A real launch: no injected state, so progress loads from storage. */
async function renderReader() {
  const utils = render(
    <CourseProvider>
      <ReaderScreen />
    </CourseProvider>
  );
  await flushAsync();
  return utils;
}

const story = getStory(STORY_ID)!;
const lastPage = story.pages.length - 1;

describe('ReaderScreen (#42)', () => {
  beforeEach(async () => {
    mockStoryId = STORY_ID;
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('shows the first page, with the words that have an item ID as buttons', async () => {
    const { getByTestId, getAllByRole } = await renderReader();
    expect(getByTestId('reader-page-text')).toBeTruthy();
    expect(getByTestId('lesson-step-text').props.children).toBe(`Página 1 de ${story.pages.length}`);
    const tappable = story.pages[0].tokens.filter((t) => t.itemId);
    expect(getAllByRole('button', { name: /toque para ver o significado/ })).toHaveLength(tappable.length);
  });

  it('a tap opens the Portuguese gloss and stores the encounter, which puts the word in both decks', async () => {
    const { getByTestId, queryByTestId } = await renderReader();
    expect(queryByTestId('gloss-sheet')).toBeNull();

    await act(async () => {
      fireEvent.press(getByTestId('token-p1-1')); // "My name is"
    });
    await flushAsync();

    expect(getByTestId('gloss-sheet')).toBeTruthy();
    expect(getByTestId('gloss-vocab-primary-term').props.children).toBe('My name is');
    expect(getByTestId('gloss-vocab-context-text').props.children).toBe(getPortugueseHelp('vocab-white-my-name-is'));

    const encounters = await encounterStorage.loadEncounters();
    expect(encounters['vocab-white-my-name-is'].sources).toEqual(['reader']);
    const decks = await reviewStorage.loadReviewRecords();
    expect(decks['pt-BR->en'].map((r) => r.vocabId)).toContain('vocab-white-my-name-is');
    expect(decks['en->pt-BR'].map((r) => r.vocabId)).toContain('vocab-white-my-name-is');

    await act(async () => {
      fireEvent.press(getByTestId('gloss-close-btn'));
    });
    expect(queryByTestId('gloss-sheet')).toBeNull();
  });

  it('hides the Portuguese translation of the page until asked', async () => {
    const { getByTestId, queryByTestId } = await renderReader();
    expect(queryByTestId('reader-translation')).toBeNull();
    await act(async () => {
      fireEvent.press(getByTestId('reader-translation-toggle'));
    });
    expect(getByTestId('reader-translation').props.children).toBe(story.pages[0].pt);
  });

  it('pages forward and back, finishes on the last page, and keeps it finished', async () => {
    const { getByTestId, queryByTestId } = await renderReader();
    expect(queryByTestId('reader-previous-btn')).toBeNull();

    for (let i = 0; i < lastPage; i++) {
      await act(async () => {
        fireEvent.press(getByTestId('reader-next-btn'));
      });
    }
    expect(getByTestId('lesson-step-text').props.children).toBe(`Página ${story.pages.length} de ${story.pages.length}`);
    expect(queryByTestId('reader-next-btn')).toBeNull();

    await act(async () => {
      fireEvent.press(getByTestId('reader-previous-btn'));
    });
    expect(getByTestId('lesson-step-text').props.children).toBe(`Página ${lastPage} de ${story.pages.length}`);
    await act(async () => {
      fireEvent.press(getByTestId('reader-next-btn'));
    });

    await act(async () => {
      fireEvent.press(getByTestId('reader-finish-btn'));
    });
    await flushAsync();
    expect(getByTestId('reader-completion-view')).toBeTruthy();

    const saved = await readerProgressStorage.loadReaderProgress();
    expect(saved[STORY_ID]).toMatchObject({ completed: true, lastPageIndex: lastPage });
  });

  it('after a reload the story reopens on the last page read', async () => {
    const first = await renderReader();
    for (let i = 0; i < 2; i++) {
      await act(async () => {
        fireEvent.press(first.getByTestId('reader-next-btn'));
      });
    }
    await flushAsync();
    first.unmount();

    const second = await renderReader();
    expect(second.getByTestId('lesson-step-text').props.children).toBe(`Página 3 de ${story.pages.length}`);
  });

  it('shows a loading state, not page 1, while stored progress loads', async () => {
    await AsyncStorage.setItem(
      READER_PROGRESS_STORAGE_KEY,
      JSON.stringify({ [STORY_ID]: { lastPageIndex: 3, completed: false, updatedAt: 1 } })
    );
    const utils = render(
      <CourseProvider>
        <ReaderScreen />
      </CourseProvider>
    );
    expect(utils.getByTestId('reader-loading')).toBeTruthy();
    expect(utils.queryByTestId('reader-page-text')).toBeNull();
    await flushAsync();
    expect(utils.getByTestId('lesson-step-text').props.children).toBe(`Página 4 de ${story.pages.length}`);
  });

  it('an unknown story ID shows a not-found view', async () => {
    mockStoryId = 'story-does-not-exist';
    const { getByTestId, getByText } = await renderReader();
    expect(getByTestId('reader-not-found-view')).toBeTruthy();
    expect(getByText('História desconhecida')).toBeTruthy();
    fireEvent.press(getByTestId('not-found-back-btn'));
    expect(mockBack).toHaveBeenCalled();
  });
});
