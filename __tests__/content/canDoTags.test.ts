/**
 * Can-do tags on exercises (CUR-2, #123).
 */
import { listExercises, validateRegistry } from '../../src/content/registry';
import { loadTargets } from '../../src/content/targets';
import { validateExercise } from '../../src/domain/content/validate';
import { ExerciseSchema } from '../../src/data/contentSchema';
import type { Exercise } from '../../src/domain/content/types';

/** Every White Belt exercise: the White packs (ex-white-*) and the White lessons (ex-1-*). */
const isWhiteExercise = (id: string) => /^ex-(white-|1-)/.test(id);

describe('can-do tags', () => {
  const targets = loadTargets();
  const known = new Set(targets.levels.flatMap((l) => l.canDos.map((c) => c.id)));
  const byId = new Map(listExercises().map((e) => [e.id, e]));

  it('tags every White Belt exercise with at least one can-do', () => {
    const white = [...byId.keys()].filter(isWhiteExercise);
    expect(white.length).toBeGreaterThanOrEqual(33);
    const untagged = white.filter((id) => !byId.get(id)?.canDoIds?.length);
    expect(untagged).toEqual([]);
  });

  it('only uses can-do ids that exist in targets.json', () => {
    const bad = listExercises().flatMap((e) => (e.canDoIds ?? []).filter((id) => !known.has(id)).map((id) => `${e.id}: ${id}`));
    expect(bad).toEqual([]);
  });

  it('keeps the registry free of validation issues', () => {
    expect(validateRegistry()).toEqual([]);
  });

  it('accepts an exercise without can-do ids (the field is optional)', () => {
    const exercise = { id: 'ex-x', type: 'translation-recall', prompt: { pt: 'a', en: 'a' }, targetAnswer: { pt: 'b', en: 'b' } };
    expect(ExerciseSchema.safeParse(exercise).success).toBe(true);
  });

  it('reports an id that is not in targets.json', () => {
    const exercise = { id: 'ex-x', type: 'translation-recall', prompt: { pt: 'a', en: 'a' }, targetAnswer: { pt: 'b', en: 'b' }, canDoIds: ['a1.nope.99'] } as Exercise;
    const issues = validateExercise(exercise, { getItemBelt: () => undefined, hasExercise: () => true, hasCanDo: (id) => known.has(id) });
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ code: 'unknown-can-do', contentId: 'ex-x' });
  });

  it('does not check can-do ids when the index cannot (older callers)', () => {
    const exercise = { id: 'ex-x', type: 'translation-recall', prompt: { pt: 'a', en: 'a' }, targetAnswer: { pt: 'b', en: 'b' }, canDoIds: ['a1.nope.99'] } as Exercise;
    expect(validateExercise(exercise, { getItemBelt: () => undefined, hasExercise: () => true })).toEqual([]);
  });
});
