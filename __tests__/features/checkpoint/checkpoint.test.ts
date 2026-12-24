/**
 * Level checkpoint logic (CUR-12, #133).
 */
import { buildCheckpoint, slugToLevel, levelToSlug, summarize } from '../../../src/features/checkpoint/checkpoint';
import { listExercises } from '../../../src/content/registry';
import { loadTargets } from '../../../src/content/targets';
import type { LevelTargets } from '../../../src/content/targets';
import type { Exercise } from '../../../src/domain/content/types';

const targets: LevelTargets = {
  version: 1,
  status: 'draft',
  note: 't',
  defaults: { minItems: 1, minExercises: 1, minExerciseTypes: 1 },
  levels: [
    {
      level: 'A1',
      belt: 'white',
      maxWordsPerSentence: 6,
      plannedItems: 1,
      grammarCeiling: 'x',
      canDos: [
        { id: 'a1.one.01', topic: 't', text: { en: 'one', pt: 'um' } },
        { id: 'a1.two.01', topic: 't', text: { en: 'two', pt: 'dois' } },
        { id: 'a1.three.01', topic: 't', text: { en: 'three', pt: 'três' } },
      ],
    },
  ],
};
const mc = (id: string, canDoIds: string[]): Exercise => ({
  id,
  type: 'multiple-choice',
  prompt: { pt: 'p', en: 'p' },
  options: [{ pt: 'a', en: 'a' }, { pt: 'b', en: 'b' }],
  correctIndex: 0,
  canDoIds,
});
const recall = (id: string, canDoIds: string[]): Exercise => ({
  id,
  type: 'translation-recall',
  prompt: { pt: 'p', en: 'p' },
  targetAnswer: { pt: 'a', en: 'a' },
  canDoIds,
});

describe('buildCheckpoint', () => {
  it('asks one multiple-choice question per can-do, using the first tagged exercise', () => {
    const cp = buildCheckpoint('A1', targets, [mc('e1', ['a1.one.01']), mc('e2', ['a1.one.01']), mc('e3', ['a1.two.01'])]);
    expect(cp.questions.map((q) => [q.canDoId, q.exercise.id])).toEqual([['a1.one.01', 'e1'], ['a1.two.01', 'e3']]);
  });

  it('lists can-dos with no multiple-choice exercise as untested, even if a recall exercise exists', () => {
    const cp = buildCheckpoint('A1', targets, [mc('e1', ['a1.one.01']), recall('r1', ['a1.two.01'])]);
    expect(cp.untested.map((u) => u.canDoId)).toEqual(['a1.two.01', 'a1.three.01']);
  });

  it('returns no questions for a level that is not in the targets', () => {
    expect(buildCheckpoint('pre-A1', targets, [mc('e1', ['a1.one.01'])]).questions).toEqual([]);
  });

  it('is the same every time', () => {
    const exercises = [mc('e1', ['a1.one.01']), mc('e2', ['a1.two.01'])];
    expect(buildCheckpoint('A1', targets, exercises)).toEqual(buildCheckpoint('A1', targets, exercises));
  });
});

describe('slugs', () => {
  it('maps route segments to levels and back', () => {
    expect(slugToLevel('pre-a1')).toBe('pre-A1');
    expect(slugToLevel('a1')).toBe('A1');
    expect(slugToLevel('a2')).toBeNull();
    expect(slugToLevel(undefined)).toBeNull();
    expect(levelToSlug('pre-A1')).toBe('pre-a1');
  });
});

describe('summarize', () => {
  const cp = buildCheckpoint('A1', targets, [mc('e1', ['a1.one.01']), mc('e2', ['a1.two.01']), mc('e3', ['a1.three.01'])]);

  it('scores the answers and keeps the can-do order', () => {
    const s = summarize(cp, { 'a1.one.01': true, 'a1.two.01': false, 'a1.three.01': true });
    expect(s).toMatchObject({ correct: 2, total: 3, score: 67 });
    expect(s.results.map((r) => r.correct)).toEqual([true, false, true]);
  });

  it('counts a can-do that was never answered as not solid', () => {
    expect(summarize(cp, { 'a1.one.01': true }).correct).toBe(1);
  });

  it('scores an empty checkpoint as 0 of 0', () => {
    expect(summarize({ level: 'A1', questions: [], untested: [] }, {})).toMatchObject({ correct: 0, total: 0, score: 0 });
  });
});

describe('the real checkpoints', () => {
  const real = (level: 'pre-A1' | 'A1') => buildCheckpoint(level, loadTargets(), listExercises());

  it('ask one question for every pre-A1 and A1 can-do', () => {
    for (const level of ['pre-A1', 'A1'] as const) {
      const cp = real(level);
      const expected = loadTargets().levels.find((l) => l.level === level)!.canDos.length;
      expect(cp.questions.length + cp.untested.length).toBe(expected);
    }
  });

  it('test every can-do now that the content covers them', () => {
    expect(real('pre-A1').untested).toEqual([]);
    expect(real('A1').untested).toEqual([]);
  });

  it('each question has at least two options and a valid correct answer', () => {
    for (const q of [...real('pre-A1').questions, ...real('A1').questions]) {
      expect(q.exercise.options.length).toBeGreaterThanOrEqual(2);
      expect(q.exercise.options[q.exercise.correctIndex]).toBeDefined();
    }
  });
});
