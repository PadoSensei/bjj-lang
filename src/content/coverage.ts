/**
 * Curriculum coverage (CUR-3): how well the content serves each can-do in
 * content/curriculum/targets.json.
 *
 * Pure functions over a ContentSet. A can-do is measured by the registry
 * exercises that list its id in `canDoIds` (CUR-2):
 * - items: distinct lexical items those exercises practise (their `itemIds`),
 * - exercises: how many exercises are tagged,
 * - types: how many different exercise types they use.
 *
 * Counted so far: registry exercises only (multiple choice and recall). Games,
 * stories and adventures are not tagged yet, and legacy lesson exercises list no
 * items, so they add exercises but no items.
 */
import type { Cefr, Exercise } from '../domain/content/types';
import type { ContentSet } from '../domain/content/validate';
import { minimumsFor, type CanDo, type LevelTargets } from './targets';

export type CoverageStatus = 'covered' | 'thin' | 'missing';

export interface CanDoCoverage {
  id: string;
  topic: string;
  text: { en: string; pt: string };
  status: CoverageStatus;
  items: number;
  exercises: number;
  exerciseTypes: number;
  required: { minItems: number; minExercises: number; minExerciseTypes: number };
  exerciseIds: string[];
}

export interface LevelCoverage {
  level: Cefr;
  belt: string;
  /** Words in the registry tagged with this level. */
  items: number;
  plannedItems: number;
  covered: number;
  thin: number;
  missing: number;
  canDos: CanDoCoverage[];
}

export interface CoverageReport {
  status: LevelTargets['status'];
  levels: LevelCoverage[];
}

function measure(canDo: CanDo, targets: LevelTargets, exercises: Exercise[]): CanDoCoverage {
  const required = minimumsFor(canDo, targets);
  const tagged = exercises.filter((e) => e.canDoIds?.includes(canDo.id));
  const items = new Set(tagged.flatMap((e) => e.itemIds ?? [])).size;
  const exerciseTypes = new Set(tagged.map((e) => e.type)).size;

  let status: CoverageStatus;
  if (tagged.length === 0) status = 'missing';
  else if (
    items >= required.minItems &&
    tagged.length >= required.minExercises &&
    exerciseTypes >= required.minExerciseTypes
  )
    status = 'covered';
  else status = 'thin';

  return {
    id: canDo.id,
    topic: canDo.topic,
    text: canDo.text,
    status,
    items,
    exercises: tagged.length,
    exerciseTypes,
    required,
    exerciseIds: tagged.map((e) => e.id),
  };
}

export function buildCoverage(targets: LevelTargets, content: ContentSet): CoverageReport {
  const levels = targets.levels.map((level) => {
    const canDos = level.canDos.map((canDo) => measure(canDo, targets, content.exercises));
    return {
      level: level.level,
      belt: level.belt,
      items: content.lexicalItems.filter((item) => item.cefr === level.level).length,
      plannedItems: level.plannedItems,
      covered: canDos.filter((c) => c.status === 'covered').length,
      thin: canDos.filter((c) => c.status === 'thin').length,
      missing: canDos.filter((c) => c.status === 'missing').length,
      canDos,
    };
  });
  return { status: targets.status, levels };
}
