/**
 * Level targets (CUR-1, #122): the file is valid and consistent with the curriculum rules.
 */
import { loadTargets, LevelTargetsSchema, minimumsFor } from '../../src/content/targets';

describe('level targets', () => {
  const targets = loadTargets();

  it('covers pre-A1, A1 and A2, in order', () => {
    expect(targets.levels.map((l) => l.level)).toEqual(['pre-A1', 'A1', 'A2']);
  });

  it('puts pre-A1 and A1 on White Belt and A2 on Blue Belt', () => {
    expect(targets.levels.map((l) => l.belt)).toEqual(['white', 'white', 'blue']);
  });

  it('keeps sentence limits from docs/content/CURRICULUM.md (White 6, Blue 12)', () => {
    expect(targets.levels.map((l) => l.maxWordsPerSentence)).toEqual([6, 6, 12]);
  });

  it('gives every can-do a unique id that starts with its level', () => {
    const all = targets.levels.flatMap((l) => l.canDos.map((c) => ({ level: l.level, id: c.id })));
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
    all.forEach(({ level, id }) => expect(id.startsWith(`${level.toLowerCase()}.`)).toBe(true));
  });

  it('has English and Portuguese text for every can-do', () => {
    targets.levels.forEach((l) =>
      l.canDos.forEach((c) => {
        expect(c.text.en.length).toBeGreaterThan(0);
        expect(c.text.pt.length).toBeGreaterThan(0);
      })
    );
  });

  it('applies the default minimums when a can-do sets none', () => {
    const canDo = targets.levels[0].canDos[0];
    expect(minimumsFor(canDo, targets)).toEqual({ minItems: 3, minExercises: 2, minExerciseTypes: 2 });
  });

  it('rejects an approved list that names nobody', () => {
    const result = LevelTargetsSchema.safeParse({ ...targets, status: 'approved', approvedBy: undefined });
    expect(result.success).toBe(false);
    expect(LevelTargetsSchema.safeParse({ ...targets, status: 'approved', approvedBy: 'Owner' }).success).toBe(true);
  });

  it('stays a draft until the owner approves (never self-approved)', () => {
    if (targets.status === 'approved') {
      expect(targets.approvedBy).toBeTruthy();
    } else {
      expect(targets.status).toBe('draft');
    }
  });
});
