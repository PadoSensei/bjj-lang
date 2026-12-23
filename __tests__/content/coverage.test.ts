/**
 * Coverage report (CUR-3, #124).
 */
import { buildCoverage } from '../../src/content/coverage';
import { getContentSet } from '../../src/content/registry';
import { loadTargets } from '../../src/content/targets';
import type { LevelTargets } from '../../src/content/targets';
import type { ContentSet } from '../../src/domain/content/validate';
import type { Exercise, LexicalItem } from '../../src/domain/content/types';

const targets: LevelTargets = {
  version: 1,
  status: 'draft',
  note: 'test',
  defaults: { minItems: 2, minExercises: 2, minExerciseTypes: 2 },
  levels: [
    {
      level: 'A1',
      belt: 'white',
      maxWordsPerSentence: 6,
      plannedItems: 10,
      grammarCeiling: 'x',
      canDos: [
        { id: 'a1.one.01', topic: 't', text: { en: 'one', pt: 'um' } },
        { id: 'a1.two.01', topic: 't', text: { en: 'two', pt: 'dois' } },
        { id: 'a1.three.01', topic: 't', text: { en: 'three', pt: 'três' }, minExercises: 1, minItems: 1, minExerciseTypes: 1 },
      ],
    },
    { level: 'pre-A1', belt: 'white', maxWordsPerSentence: 6, plannedItems: 5, grammarCeiling: 'x', canDos: [{ id: 'pre-a1.x.01', topic: 't', text: { en: 'x', pt: 'x' } }] },
    { level: 'A2', belt: 'blue', maxWordsPerSentence: 12, plannedItems: 5, grammarCeiling: 'x', canDos: [{ id: 'a2.x.01', topic: 't', text: { en: 'x', pt: 'x' } }] },
  ],
};

const mc = (id: string, canDoIds: string[], itemIds: string[]): Exercise => ({
  id,
  type: 'multiple-choice',
  prompt: { pt: 'p', en: 'p' },
  options: [{ pt: 'a', en: 'a' }, { pt: 'b', en: 'b' }],
  correctIndex: 0,
  canDoIds,
  itemIds,
});
const recall = (id: string, canDoIds: string[], itemIds: string[]): Exercise => ({
  id,
  type: 'translation-recall',
  prompt: { pt: 'p', en: 'p' },
  targetAnswer: { pt: 'a', en: 'a' },
  canDoIds,
  itemIds,
});

const content = (exercises: Exercise[], items: Partial<LexicalItem>[] = []): ContentSet =>
  ({ lexicalItems: items as LexicalItem[], exercises, lessons: [], stories: [], scenarios: [], allIds: [] }) as ContentSet;

describe('buildCoverage', () => {
  const find = (report: ReturnType<typeof buildCoverage>, id: string) =>
    report.levels.flatMap((l) => l.canDos).find((c) => c.id === id)!;

  it('marks a can-do with no exercises as missing', () => {
    expect(find(buildCoverage(targets, content([])), 'a1.one.01').status).toBe('missing');
  });

  it('marks a can-do below the minimums as thin', () => {
    const report = buildCoverage(targets, content([mc('e1', ['a1.one.01'], ['i1'])]));
    const row = find(report, 'a1.one.01');
    expect(row.status).toBe('thin');
    expect(row).toMatchObject({ items: 1, exercises: 1, exerciseTypes: 1 });
  });

  it('marks a can-do that meets items, exercises and types as covered', () => {
    const report = buildCoverage(targets, content([mc('e1', ['a1.one.01'], ['i1', 'i2']), recall('e2', ['a1.one.01'], ['i2'])]));
    expect(find(report, 'a1.one.01').status).toBe('covered');
  });

  it('needs two different exercise types, not just two exercises', () => {
    const report = buildCoverage(targets, content([mc('e1', ['a1.one.01'], ['i1', 'i2']), mc('e2', ['a1.one.01'], ['i3'])]));
    expect(find(report, 'a1.one.01')).toMatchObject({ status: 'thin', exerciseTypes: 1 });
  });

  it('counts distinct items once', () => {
    const report = buildCoverage(targets, content([mc('e1', ['a1.one.01'], ['i1']), recall('e2', ['a1.one.01'], ['i1'])]));
    expect(find(report, 'a1.one.01').items).toBe(1);
  });

  it('uses a can-do own minimums over the defaults', () => {
    const report = buildCoverage(targets, content([mc('e1', ['a1.three.01'], ['i1'])]));
    expect(find(report, 'a1.three.01').status).toBe('covered');
  });

  it('counts words by level and summarises each level', () => {
    const report = buildCoverage(targets, content([mc('e1', ['a1.one.01'], ['i1'])], [{ cefr: 'A1' }, { cefr: 'A1' }, { cefr: 'pre-A1' }]));
    const a1 = report.levels.find((l) => l.level === 'A1')!;
    expect(a1).toMatchObject({ items: 2, plannedItems: 10, covered: 0, thin: 1, missing: 2 });
    expect(report.levels.find((l) => l.level === 'pre-A1')!.items).toBe(1);
  });
});

describe('coverage of the real content', () => {
  const report = buildCoverage(loadTargets(), getContentSet());

  it('reports pre-A1, A1 and A2 with every can-do from targets.json', () => {
    expect(report.levels.map((l) => l.level)).toEqual(['pre-A1', 'A1', 'A2']);
    const counts = report.levels.map((l) => l.canDos.length);
    expect(counts).toEqual(loadTargets().levels.map((l) => l.canDos.length));
    report.levels.forEach((l) => expect(l.covered + l.thin + l.missing).toBe(l.canDos.length));
  });

  it('finds the academy-things can-do missing (no content yet)', () => {
    const gym = report.levels[0].canDos.find((c) => c.id === 'pre-a1.gym.01')!;
    expect(gym.status).toBe('missing');
  });

  it('finds every A2 can-do missing (Blue Belt packs are not written)', () => {
    expect(report.levels[2].canDos.every((c) => c.status === 'missing')).toBe(true);
  });
});
