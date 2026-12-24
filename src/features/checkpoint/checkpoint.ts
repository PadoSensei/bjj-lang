/**
 * Level checkpoint (CUR-12, #133).
 *
 * A short quiz for one level (pre-A1 or A1): one multiple-choice question for
 * each can-do in content/curriculum/targets.json. The question is the first
 * multiple-choice exercise in the registry tagged with that can-do (CUR-2), so
 * the quiz is the same every time and changes only when the content changes.
 *
 * A can-do with no multiple-choice exercise is listed as "untested", never
 * silently dropped.
 */
import type { Exercise } from '../../domain/content/types';
import type { LevelTargets } from '../../content/targets';
import type { MultipleChoiceExercise } from '../../types/lesson';

export type CheckpointLevel = 'pre-A1' | 'A1';

export const CHECKPOINT_LEVELS: readonly CheckpointLevel[] = ['pre-A1', 'A1'];

/** Route segment for a level: "pre-a1" or "a1". */
export const levelToSlug = (level: CheckpointLevel): string => level.toLowerCase();

export function slugToLevel(slug: string | undefined): CheckpointLevel | null {
  return CHECKPOINT_LEVELS.find((level) => levelToSlug(level) === slug) ?? null;
}

export interface CheckpointQuestion {
  canDoId: string;
  canDoText: { en: string; pt: string };
  exercise: MultipleChoiceExercise;
}

export interface Checkpoint {
  level: CheckpointLevel;
  questions: CheckpointQuestion[];
  /** Can-dos that have no multiple-choice exercise yet. */
  untested: { canDoId: string; canDoText: { en: string; pt: string } }[];
}

export function buildCheckpoint(level: CheckpointLevel, targets: LevelTargets, exercises: Exercise[]): Checkpoint {
  const levelTargets = targets.levels.find((l) => l.level === level);
  const questions: CheckpointQuestion[] = [];
  const untested: Checkpoint['untested'] = [];

  for (const canDo of levelTargets?.canDos ?? []) {
    const exercise = exercises.find((e) => e.type === 'multiple-choice' && e.canDoIds?.includes(canDo.id));
    if (exercise) questions.push({ canDoId: canDo.id, canDoText: canDo.text, exercise: exercise as MultipleChoiceExercise });
    else untested.push({ canDoId: canDo.id, canDoText: canDo.text });
  }
  return { level, questions, untested };
}

export interface CanDoResult {
  canDoId: string;
  canDoText: { en: string; pt: string };
  correct: boolean;
}

export interface CheckpointSummary {
  results: CanDoResult[];
  correct: number;
  total: number;
  /** 0 to 100, rounded. */
  score: number;
}

export function summarize(checkpoint: Checkpoint, answers: Record<string, boolean>): CheckpointSummary {
  const results = checkpoint.questions.map((q) => ({
    canDoId: q.canDoId,
    canDoText: q.canDoText,
    correct: answers[q.canDoId] === true,
  }));
  const correct = results.filter((r) => r.correct).length;
  const total = results.length;
  return { results, correct, total, score: total === 0 ? 0 : Math.round((correct / total) * 100) };
}
