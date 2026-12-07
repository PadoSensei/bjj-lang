import { z } from 'zod';

/** How far the learner has read one story. */
export interface StoryProgress {
  /** The page the learner was last on, so the story reopens there (0-based). */
  lastPageIndex: number;
  /** True once the learner has finished the story. Never goes back to false. */
  completed: boolean;
  /** When the learner first finished the story. */
  completedAt?: number;
  updatedAt: number;
}

/** Reader progress keyed by story ID. Direction-independent. */
export type ReaderProgressMap = Record<string, StoryProgress>;

export const StoryProgressSchema = z.object({
  lastPageIndex: z.number().int().nonnegative(),
  completed: z.boolean(),
  completedAt: z.number().optional(),
  updatedAt: z.number(),
});

export const ReaderProgressMapSchema = z.record(z.string(), StoryProgressSchema);
