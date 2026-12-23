/**
 * Level targets (CUR-1): what a learner must be able to do at each CEFR level.
 *
 * Source of truth for curriculum coverage. The data lives in
 * content/curriculum/targets.json and is described in docs/curriculum/LEVEL_TARGETS.md.
 * Later issues tag content with can-do ids (CUR-2) and measure coverage (CUR-3, CUR-4).
 */
import { z } from 'zod';
import targetsJson from '../../content/curriculum/targets.json';

const MIN_ID = /^(pre-a1|a1|a2)\.[a-z]+\.\d{2}$/;

const CanDoSchema = z.object({
  id: z.string().regex(MIN_ID, 'can-do id looks like a1.intro.01'),
  topic: z.string().min(1),
  text: z.object({ en: z.string().min(1), pt: z.string().min(1) }),
  minItems: z.number().int().positive().optional(),
  minExercises: z.number().int().positive().optional(),
  minExerciseTypes: z.number().int().positive().optional(),
});

const LevelSchema = z.object({
  level: z.enum(['pre-A1', 'A1', 'A2']),
  belt: z.enum(['white', 'blue']),
  maxWordsPerSentence: z.number().int().positive(),
  plannedItems: z.number().int().positive(),
  grammarCeiling: z.string().min(1),
  canDos: z.array(CanDoSchema).min(1),
});

export const LevelTargetsSchema = z
  .object({
  version: z.literal(1),
  status: z.enum(['draft', 'approved']),
  /** Set when the owner approves the list. */
  approvedBy: z.string().min(1).optional(),
  note: z.string(),
  defaults: z.object({
    minItems: z.number().int().positive(),
    minExercises: z.number().int().positive(),
    minExerciseTypes: z.number().int().positive(),
  }),
  levels: z.array(LevelSchema).length(3),
  })
  .refine((t) => t.status !== 'approved' || Boolean(t.approvedBy), {
    path: ['approvedBy'],
    message: 'an approved list must name who approved it',
  });

export type LevelTargets = z.infer<typeof LevelTargetsSchema>;
export type CanDo = z.infer<typeof CanDoSchema>;
export type LevelTarget = z.infer<typeof LevelSchema>;

/** Validated targets. Throws with the failing field if the JSON is wrong. */
export function loadTargets(): LevelTargets {
  const parsed = LevelTargetsSchema.safeParse(targetsJson);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Invalid content/curriculum/targets.json: ${issue.path.join('.')}: ${issue.message}`);
  }
  return parsed.data;
}

/** Minimums for a can-do: its own, or the file defaults. */
export function minimumsFor(canDo: CanDo, targets: LevelTargets) {
  return {
    minItems: canDo.minItems ?? targets.defaults.minItems,
    minExercises: canDo.minExercises ?? targets.defaults.minExercises,
    minExerciseTypes: canDo.minExerciseTypes ?? targets.defaults.minExerciseTypes,
  };
}
