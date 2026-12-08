/**
 * Games exercise-set runner (#43).
 *
 * Generalises the lesson flow to a named set of sentence-builder exercises:
 *   - Tiles are drawn from the answer; the learner arranges them.
 *   - Correct answers record encounters (`source: 'game'`).
 *   - Best score persists via CourseContext.
 *   - `useLesson` stays unchanged; this hook stands alone.
 */
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useCourse } from '../../context/CourseContext';
import type {
  ExerciseSet,
  SentenceBuilderExercise,
  SentenceBuilderResult,
  MatchingPairsResult,
} from '../../types/games';
import { evaluateSentenceOrder } from '../../domain/games/evaluateSentenceOrder';

export type ExerciseSetStep = 'exercise' | 'completion';

export interface UseExerciseSetReturn {
  exerciseSet: ExerciseSet | null;
  step: ExerciseSetStep;
  currentExercise: SentenceBuilderExercise | null;
  currentExerciseRaw: ExerciseSet['exercises'][number] | null;
  currentIndex: number;
  totalExercises: number;
  /** Tiles available to place, in the shuffled bank. Placed tiles are absent. */
  bankTiles: string[];
  /** Tiles the learner has placed so far, in order. */
  placedTiles: string[];
  isSubmitted: boolean;
  isCorrect: boolean | null;
  correctSentence: string;
  results: (SentenceBuilderResult | MatchingPairsResult)[];
  /** 0–100; only meaningful at the completion step. */
  score: number;
  progressText: string;
  placeTile: (tile: string) => void;
  removeTile: (index: number) => void;
  submit: () => void;
  /** Call when a MatchingPairsView reports all pairs matched. */
  completeMatchingPairs: (result: MatchingPairsResult) => void;
  next: () => void;
  retry: () => void;
}

/** Shuffle an array (Fisher-Yates). Pure – does not mutate input. */
function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeBankTiles(exercise: SentenceBuilderExercise): string[] {
  return shuffled(exercise.answerTiles);
}

export function useExerciseSet(exerciseSet: ExerciseSet | null): UseExerciseSetReturn {
  const { recordEncounter } = useCourse();

  const [step, setStep] = useState<ExerciseSetStep>('exercise');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [bankTiles, setBankTiles] = useState<string[]>([]);
  const [placedTiles, setPlacedTiles] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctSentence, setCorrectSentence] = useState('');
  const [results, setResults] = useState<(SentenceBuilderResult | MatchingPairsResult)[]>([]);

  const currentExerciseRaw = useMemo(
    () => exerciseSet?.exercises[currentIndex] ?? null,
    [exerciseSet, currentIndex]
  );

  // Narrowed to SentenceBuilderExercise for hooks that need it; null for other types.
  const currentExercise = useMemo(
    () =>
      currentExerciseRaw?.type === 'sentence-builder'
        ? (currentExerciseRaw as SentenceBuilderExercise)
        : null,
    [currentExerciseRaw]
  );

  // Reset tile state whenever the exercise changes
  const prevExerciseIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!currentExerciseRaw) return;
    if (prevExerciseIdRef.current === currentExerciseRaw.id) return;
    prevExerciseIdRef.current = currentExerciseRaw.id;
    if (currentExercise) {
      setBankTiles(makeBankTiles(currentExercise));
    } else {
      setBankTiles([]);
    }
    setPlacedTiles([]);
    setIsSubmitted(false);
    setIsCorrect(null);
    setCorrectSentence('');
  }, [currentExerciseRaw, currentExercise]);

  const totalExercises = exerciseSet?.exercises.length ?? 0;

  const placeTile = useCallback(
    (tile: string) => {
      if (isSubmitted) return;
      setBankTiles((prev) => {
        const idx = prev.indexOf(tile);
        if (idx === -1) return prev;
        const next = [...prev];
        next.splice(idx, 1);
        return next;
      });
      setPlacedTiles((prev) => [...prev, tile]);
    },
    [isSubmitted]
  );

  const removeTile = useCallback(
    (index: number) => {
      if (isSubmitted) return;
      setPlacedTiles((prev) => {
        if (index < 0 || index >= prev.length) return prev;
        const tile = prev[index];
        const next = [...prev];
        next.splice(index, 1);
        setBankTiles((bank) => [...bank, tile]);
        return next;
      });
    },
    [isSubmitted]
  );

  const submit = useCallback(() => {
    if (!currentExercise || isSubmitted || placedTiles.length === 0) return;
    const { isCorrect: correct, correctSentence: canonical } = evaluateSentenceOrder(
      placedTiles,
      currentExercise.answerTiles
    );
    setIsCorrect(correct);
    setCorrectSentence(canonical);
    setIsSubmitted(true);

    const result: SentenceBuilderResult = {
      exerciseId: currentExercise.id,
      type: 'sentence-builder',
      isCorrect: correct,
    };
    setResults((prev) => [...prev.filter((r) => r.exerciseId !== currentExercise.id), result]);

    // Record encounters for correct answers
    if (correct && currentExercise.itemIds?.length) {
      const contentId = currentExercise.storyId ?? exerciseSet?.id;
      currentExercise.itemIds.forEach((itemId) => {
        recordEncounter(itemId, 'game', contentId).catch((e) =>
          console.warn('Failed to record encounter:', e)
        );
      });
    }
  }, [currentExercise, isSubmitted, placedTiles, exerciseSet, recordEncounter]);

  /**
   * Called by MatchingPairsView when all pairs are matched.
   * Records encounters then advances to the next exercise.
   */
  const completeMatchingPairs = useCallback(
    (result: MatchingPairsResult) => {
      setResults((prev) => [
        ...prev.filter((r) => r.exerciseId !== result.exerciseId),
        result,
      ]);
      // Record encounters
      if (currentExerciseRaw?.type === 'matching-pairs' && currentExerciseRaw.itemIds?.length) {
        currentExerciseRaw.itemIds.forEach((itemId) => {
          recordEncounter(itemId, 'game', exerciseSet?.id).catch((e) =>
            console.warn('Failed to record encounter:', e)
          );
        });
      }
      // Advance
      if (!exerciseSet) return;
      if (currentIndex < exerciseSet.exercises.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else {
        setStep('completion');
      }
    },
    [currentExerciseRaw, currentIndex, exerciseSet, recordEncounter]
  );

  const next = useCallback(() => {
    if (!exerciseSet) return;
    if (currentIndex < exerciseSet.exercises.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setStep('completion');
    }
  }, [exerciseSet, currentIndex]);

  const retry = useCallback(() => {
    if (!exerciseSet) return;
    setStep('exercise');
    setCurrentIndex(0);
    setResults([]);
    setIsSubmitted(false);
    setIsCorrect(null);
    setCorrectSentence('');
    prevExerciseIdRef.current = null;
  }, [exerciseSet]);

  const score = useMemo(() => {
    if (totalExercises === 0) return 0;
    const correct = results.filter((r) => r.isCorrect).length;
    return Math.round((correct / totalExercises) * 100);
  }, [results, totalExercises]);

  const progressText = useMemo(() => {
    if (step === 'completion') return 'Jogo concluído';
    if (totalExercises === 0) return '';
    return `Frase ${currentIndex + 1} de ${totalExercises}`;
  }, [step, currentIndex, totalExercises]);

  return {
    exerciseSet,
    step,
    currentExercise,
    currentExerciseRaw,
    currentIndex,
    totalExercises,
    bankTiles,
    placedTiles,
    isSubmitted,
    isCorrect,
    correctSentence,
    results,
    score,
    progressText,
    placeTile,
    removeTile,
    submit,
    completeMatchingPairs,
    next,
    retry,
  };
}
