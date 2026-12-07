/**
 * Types for the Games exercise-set runner (#43).
 */
import { LocalizedText } from './lesson';

/** A sentence-builder item: the learner drags/taps tiles into the right order. */
export interface SentenceBuilderExercise {
  id: string;
  type: 'sentence-builder';
  /** Localised prompt shown above the tile bank. */
  prompt: LocalizedText;
  /**
   * The correct tile order. Each element is one "word" (may include
   * punctuation attached to the preceding word, e.g. "OSS!").
   */
  answerTiles: string[];
  /** Lexical item IDs this exercise practises (ADR-008). */
  itemIds?: string[];
  /** Story id this comprehension item came from, if applicable. */
  storyId?: string;
}

export interface SentenceBuilderResult {
  exerciseId: string;
  type: 'sentence-builder';
  isCorrect: boolean;
}

/** A named, ordered collection of exercises that is not tied to vocabulary. */
export interface ExerciseSet {
  id: string;
  title: LocalizedText;
  exercises: SentenceBuilderExercise[];
}

/** Progress record for an exercise set. */
export interface ExerciseSetProgress {
  /** Number of times the set was completed. */
  timesCompleted: number;
  /** Best percentage score (0–100). */
  bestScore: number;
  /** Timestamp of the last completion. */
  lastCompletedAt: number;
}
