/**
 * Persisted adventure progress types (#44).
 */
import { z } from 'zod';

export interface AdventureProgress {
  /** Last node the learner was on (so the scenario resumes there). */
  lastNodeId: string;
  /** Endings that have been reached at least once. */
  endingsReached: Array<'good' | 'retry'>;
  /** Whether the 'good' ending has ever been reached. */
  completed: boolean;
  updatedAt: number;
}

export interface AdventureProgressMap {
  [scenarioId: string]: AdventureProgress;
}

export const AdventureProgressSchema = z.object({
  lastNodeId: z.string(),
  endingsReached: z.array(z.enum(['good', 'retry'])),
  completed: z.boolean(),
  updatedAt: z.number(),
});

export const AdventureProgressMapSchema = z.record(z.string(), AdventureProgressSchema);
