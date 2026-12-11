import { EXERCISE_SETS } from '../../src/data/exerciseSets';
import { getContentSet } from '../../src/content/registry';

describe('every White Belt games set (milestone P2.5)', () => {
  const known = new Set(getContentSet().lexicalItems.map((i) => i.id));
  const whiteSets = Object.values(EXERCISE_SETS).filter((s) => s.id.startsWith('games-white-'));

  it('covers all six packs', () => {
    expect(whiteSets.map((s) => s.id).sort()).toEqual([
      'games-white-actions',
      'games-white-belt-1',
      'games-white-body',
      'games-white-communication',
      'games-white-greetings',
      'games-white-numbers',
    ]);
  });

  it.each(whiteSets.map((s) => [s.id, s] as const))('%s has a sentence builder and a matching-pairs exercise', (_id, set) => {
    const types = set.exercises.map((e) => e.type);
    expect(types).toContain('sentence-builder');
    expect(types).toContain('matching-pairs');
  });

  it.each(whiteSets.map((s) => [s.id, s] as const))('%s references only real words and sane pair counts', (_id, set) => {
    set.exercises.forEach((e) => {
      (e.itemIds ?? []).forEach((id) => expect(known.has(id)).toBe(true));
      if (e.type === 'matching-pairs') {
        expect(e.pairs.length).toBeGreaterThanOrEqual(2);
        expect(e.pairs.length).toBeLessThanOrEqual(8);
      }
    });
  });
});
