/**
 * White Belt full-pass integration test (#83 / P2.5-9).
 *
 * Plays every White Belt pack (6) through the real screens: Reader, Adventure and Games.
 * Then checks that every new word reached both flashcard decks, that rating a card in
 * one deck leaves the other alone, and that progress survives a fresh launch.
 *
 * The tests share one AsyncStorage on purpose and run in order: the first three play
 * the packs, the rest check what that play left behind (like one learner's first week).
 * Everything the screens need (token positions, choice IDs, answer tiles, pairs) is
 * read from the content itself, so the test follows the content when packs change.
 */
import React from 'react';
import { render, fireEvent, act, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { flushAsync } from '../../test-utils/flushAsync';
import { CourseProvider } from '../../src/context/CourseContext';
import { encounterStorage } from '../../src/services/storage/encounterStorage';
import { reviewStorage } from '../../src/services/storage/reviewStorage';
import { getContentSet } from '../../src/content/registry';
import { EXERCISE_SETS } from '../../src/data/exerciseSets';
import { getWhiteBeltPath } from '../../src/features/hub/whiteBeltPath';
import type { Scenario } from '../../src/domain/content/types';
import type { EncounterSource } from '../../src/types/encounter';

import ReaderScreen from '../../app/read/[storyId]';
import PlayScreen from '../../app/play/[exerciseSetId]';
import AdventureScreen from '../../app/adventure/[scenarioId]';
import ReviewScreen from '../../app/review';
import HomeScreen from '../../app/index';

// ─────────────────────────────────────────────────────────────────────────────
// Router mock: each screen reads its own param
// ─────────────────────────────────────────────────────────────────────────────
const mockPush = jest.fn();
let mockStoryId = '';
let mockExerciseSetId = '';
let mockScenarioId = '';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn(), canGoBack: () => true }),
  useLocalSearchParams: () => ({
    storyId: mockStoryId,
    exerciseSetId: mockExerciseSetId,
    scenarioId: mockScenarioId,
  }),
}));

// ─────────────────────────────────────────────────────────────────────────────
// Content read once from the registry
// ─────────────────────────────────────────────────────────────────────────────
const PATH = getWhiteBeltPath();
const ALL_WORD_IDS = PATH.flatMap((p) => p.wordIds);
const CONTENT = getContentSet();

/** Choice IDs that lead from the start node to the "good" ending (breadth-first). */
function goodPathChoiceIds(scenario: Scenario): string[] {
  const queue: { nodeId: string; choices: string[] }[] = [{ nodeId: scenario.startNodeId, choices: [] }];
  const seen = new Set<string>([scenario.startNodeId]);
  while (queue.length > 0) {
    const { nodeId, choices } = queue.shift()!;
    const node = scenario.nodes[nodeId];
    if (node.ending === 'good') return choices;
    for (const choice of node.choices) {
      if (seen.has(choice.nextNodeId)) continue;
      seen.add(choice.nextNodeId);
      queue.push({ nodeId: choice.nextNodeId, choices: [...choices, choice.id] });
    }
  }
  throw new Error(`No good ending reachable in ${scenario.id}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
async function flush() {
  await act(async () => {
    await flushAsync();
  });
}

async function press(element: Parameters<typeof fireEvent.press>[0]) {
  await act(async () => {
    fireEvent.press(element);
  });
  await flush();
}

/** Render with no injected state, so the provider loads from storage like a real launch. */
function renderApp(ui: React.ReactElement) {
  return render(<CourseProvider initialDirection="pt-BR->en">{ui}</CourseProvider>);
}

async function expectEncountered(itemIds: string[], source: EncounterSource) {
  const encounters = await encounterStorage.loadEncounters();
  itemIds.forEach((id) => {
    expect({ id, met: encounters[id] !== undefined }).toEqual({ id, met: true });
    expect({ id, sources: encounters[id]?.sources.includes(source) }).toEqual({ id, sources: true });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Suite
// ─────────────────────────────────────────────────────────────────────────────
describe('White Belt full pass: all six packs (#83)', () => {
  beforeAll(async () => {
    await AsyncStorage.clear();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('0. the path has six packs and 42 new words', () => {
    expect(PATH).toHaveLength(6);
    expect(ALL_WORD_IDS).toHaveLength(42);
  });

  // ── 1. Reader ───────────────────────────────────────────────────────────────
  it('1. every story can be read to the end, and tapping each word records a reader encounter', async () => {
    for (const entry of PATH) {
      mockStoryId = entry.storyId;
      const story = CONTENT.stories.find((s) => s.id === entry.storyId)!;
      const { getByTestId, queryByTestId, unmount } = renderApp(<ReaderScreen />);
      await flush();

      for (let pageIndex = 0; pageIndex < story.pages.length; pageIndex++) {
        const page = story.pages[pageIndex];
        for (let tokenIndex = 0; tokenIndex < page.tokens.length; tokenIndex++) {
          if (!page.tokens[tokenIndex].itemId) continue;
          await press(getByTestId(`token-${page.id}-${tokenIndex}`));
          await press(getByTestId('gloss-close-btn'));
        }
        const isLast = pageIndex === story.pages.length - 1;
        await press(getByTestId(isLast ? 'reader-finish-btn' : 'reader-next-btn'));
      }

      expect({ story: entry.storyId, finished: queryByTestId('reader-completion-view') !== null }).toEqual({
        story: entry.storyId,
        finished: true,
      });
      unmount();
    }

    await expectEncountered(ALL_WORD_IDS, 'reader');
  });

  // ── 2. Adventure ─────────────────────────────────────────────────────────────
  it('2. every adventure can be finished on the good path, and each choice records an adventure encounter', async () => {
    for (const entry of PATH) {
      mockScenarioId = entry.scenarioId;
      const scenario = CONTENT.scenarios.find((s) => s.id === entry.scenarioId)!;
      const choiceIds = goodPathChoiceIds(scenario);
      const { getByTestId, queryByTestId, unmount } = renderApp(<AdventureScreen />);
      await flush();

      for (const choiceId of choiceIds) {
        await press(getByTestId(`choice-btn-${choiceId}`));
        await press(getByTestId('choice-continue-btn'));
      }

      expect({ scenario: entry.scenarioId, ended: queryByTestId('adventure-ending') !== null }).toEqual({
        scenario: entry.scenarioId,
        ended: true,
      });
      unmount();

      // Every word on the good path was met in this adventure.
      const onPath = new Set<string>();
      let nodeId = scenario.startNodeId;
      for (const choiceId of choiceIds) {
        const choice = scenario.nodes[nodeId].choices.find((c) => c.id === choiceId)!;
        (choice.itemIds ?? []).forEach((id) => onPath.add(id));
        nodeId = choice.nextNodeId;
      }
      await expectEncountered([...onPath], 'adventure');
    }
  });

  // ── 3. Games ─────────────────────────────────────────────────────────────────
  it('3. every games set can be completed, including its matching-pairs exercise', async () => {
    for (const entry of PATH) {
      mockExerciseSetId = entry.gameSetId;
      const set = EXERCISE_SETS[entry.gameSetId];
      const { getByTestId, queryByTestId, unmount } = renderApp(<PlayScreen />);
      await flush();

      for (const exercise of set.exercises) {
        if (exercise.type === 'matching-pairs') {
          for (let i = 0; i < exercise.pairs.length; i++) {
            await press(getByTestId(`matching-left-${i}`));
            await press(getByTestId(`matching-right-${i}`));
          }
        } else {
          for (const tile of exercise.answerTiles) {
            await press(within(getByTestId('sb-bank')).getAllByText(tile)[0]);
          }
          await press(getByTestId('sb-submit-btn'));
          await press(getByTestId('sb-next-btn'));
        }
      }

      expect({ set: entry.gameSetId, done: queryByTestId('play-completion') !== null }).toEqual({
        set: entry.gameSetId,
        done: true,
      });
      unmount();

      const played = [...new Set(set.exercises.flatMap((e) => e.itemIds ?? []))];
      await expectEncountered(played, 'game');
    }
  });

  // ── 4 and 5. Both decks ──────────────────────────────────────────────────────
  it('4. all 42 new words are in the Portuguese to English deck', async () => {
    const decks = await reviewStorage.loadReviewRecords();
    const ids = new Set(decks['pt-BR->en'].map((r) => r.vocabId));
    expect(ALL_WORD_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('5. all 42 new words are in the English to Portuguese deck', async () => {
    const decks = await reviewStorage.loadReviewRecords();
    const ids = new Set(decks['en->pt-BR'].map((r) => r.vocabId));
    expect(ALL_WORD_IDS.filter((id) => !ids.has(id))).toEqual([]);
  });

  // ── 6. Deck isolation ────────────────────────────────────────────────────────
  it('6. rating a card in the Portuguese to English deck leaves the other deck untouched', async () => {
    const before = await reviewStorage.loadReviewRecords();
    const enPtBefore = JSON.stringify(before['en->pt-BR']);
    const ptEnBefore = JSON.stringify(before['pt-BR->en']);

    const { getByTestId, unmount } = renderApp(<ReviewScreen />);
    await flush();
    await press(getByTestId('review-show-answer-btn'));
    await press(getByTestId('review-remembered-btn'));
    unmount();

    const after = await reviewStorage.loadReviewRecords();
    expect(JSON.stringify(after['pt-BR->en'])).not.toBe(ptEnBefore); // the rating was saved
    expect(JSON.stringify(after['en->pt-BR'])).toBe(enPtBefore); // the other deck did not move
  });

  // ── 7. Persistence ───────────────────────────────────────────────────────────
  it('7. a fresh launch still shows every pack as finished on the hub', async () => {
    const encounters = await encounterStorage.loadEncounters();
    expect(ALL_WORD_IDS.filter((id) => encounters[id] === undefined)).toEqual([]);

    const { getByTestId } = renderApp(<HomeScreen />);
    await flush();

    PATH.forEach((entry) => {
      const total = entry.wordIds.length;
      expect(getByTestId(`path-pack-progress-${entry.packId}`).props.children).toBe(
        `${total} de ${total} termos vistos`
      );
      expect(getByTestId(`path-pack-start-${entry.packId}`)).toHaveTextContent('Revisar');
    });
  });
});
