/**
 * Tests for the White Belt path helper (#82 / P2.5-7).
 */
import { getWhiteBeltPath, getPackProgress } from '../../../src/features/hub/whiteBeltPath';
import { getContentSet } from '../../../src/content/registry';
import { EXERCISE_SETS } from '../../../src/data/exerciseSets';
import type { EncounterMap } from '../../../src/types/encounter';

const ORDER = [
  'white-first-class',
  'white-greetings',
  'white-numbers',
  'white-body',
  'white-actions',
  'white-communication',
];

const met = (): EncounterMap[string] => ({ firstSeenAt: 1, sources: ['reader'], lookups: 1 });

describe('getWhiteBeltPath()', () => {
  const path = getWhiteBeltPath();

  it('1. lists all six White Belt packs in learning order', () => {
    expect(path.map((p) => p.packId)).toEqual(ORDER);
  });

  it('2. every entry points at a real story, adventure and games set', () => {
    const { stories, scenarios } = getContentSet();
    path.forEach((entry) => {
      expect(stories.some((s) => s.id === entry.storyId)).toBe(true);
      expect(scenarios.some((s) => s.id === entry.scenarioId)).toBe(true);
      expect(EXERCISE_SETS[entry.gameSetId]).toBeDefined();
    });
  });

  it('3. word counts match the packs (4, 8, 8, 6, 8, 8)', () => {
    expect(path.map((p) => p.wordIds.length)).toEqual([4, 8, 8, 6, 8, 8]);
  });

  it('4. no word belongs to two packs', () => {
    const all = path.flatMap((p) => p.wordIds);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe('getPackProgress()', () => {
  const greetings = getWhiteBeltPath()[1];

  it('5. nothing met means 0 seen and not complete', () => {
    expect(getPackProgress(greetings, {})).toEqual({ seen: 0, total: 8, complete: false });
  });

  it('6. counts only the words the learner has met', () => {
    const encounters: EncounterMap = {
      [greetings.wordIds[0]]: met(),
      [greetings.wordIds[1]]: met(),
      'vocab-1-1-1': met(), // a word from another pack does not count
    };
    expect(getPackProgress(greetings, encounters)).toEqual({ seen: 2, total: 8, complete: false });
  });

  it('7. all words met means complete', () => {
    const encounters: EncounterMap = Object.fromEntries(greetings.wordIds.map((id) => [id, met()]));
    expect(getPackProgress(greetings, encounters)).toEqual({ seen: 8, total: 8, complete: true });
  });
});
