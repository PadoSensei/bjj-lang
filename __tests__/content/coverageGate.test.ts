/**
 * Coverage gate (CUR-4, #125).
 *
 * pre-A1 and A1 can-dos must meet their minimums in targets.json. Today's gaps
 * are listed in content/curriculum/coverage-baseline.json, so the gate passes
 * now and only moves one way: a new gap fails CI, and a gap that has been
 * closed must be removed from the baseline. A2 is report-only until CUR-18.
 */
import baseline from '../../content/curriculum/coverage-baseline.json';
import { buildCoverage } from '../../src/content/coverage';
import { getContentSet } from '../../src/content/registry';
import { loadTargets } from '../../src/content/targets';

const ENFORCED = ['pre-A1', 'A1'] as const;
const allowed = baseline.allowBelowTarget as Record<string, string[]>;
const report = buildCoverage(loadTargets(), getContentSet());

describe('coverage gate (pre-A1 and A1)', () => {
  for (const level of ENFORCED) {
    const row = report.levels.find((l) => l.level === level)!;
    const list = allowed[level] ?? [];

    it(`${level}: no can-do falls below target unless the baseline allows it`, () => {
      const newGaps = row.canDos.filter((c) => c.status !== 'covered' && !list.includes(c.id)).map((c) => `${c.id} (${c.status})`);
      expect(newGaps).toEqual([]);
    });

    it(`${level}: the baseline lists only can-dos that are still below target`, () => {
      const stale = list.filter((id) => row.canDos.find((c) => c.id === id)?.status === 'covered');
      expect(stale).toEqual([]); // covered now: remove it from coverage-baseline.json
    });

    it(`${level}: every baseline id exists in targets.json`, () => {
      const known = row.canDos.map((c) => c.id);
      expect(list.filter((id) => !known.includes(id))).toEqual([]);
    });
  }

  it('does not enforce A2 (report-only)', () => {
    expect(Object.keys(allowed).sort()).toEqual([...ENFORCED].sort());
  });
});
