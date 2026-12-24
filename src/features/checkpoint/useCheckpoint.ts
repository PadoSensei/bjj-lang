/**
 * Runs a level checkpoint (CUR-12). One question per can-do, no vocabulary
 * screen, no hints. Nothing is saved: the result is shown once, and the learner
 * can run the checkpoint again.
 */
import { useCallback, useMemo, useState } from 'react';
import type { CourseDirection } from '../../domain/direction';
import { getFormattedExerciseData, type FormattedExerciseData } from '../lesson/useLesson';
import { summarize, type Checkpoint, type CheckpointQuestion, type CheckpointSummary } from './checkpoint';

export type CheckpointStep = 'exercise' | 'result';

export interface UseCheckpointReturn {
  step: CheckpointStep;
  currentIndex: number;
  totalQuestions: number;
  currentQuestion: CheckpointQuestion | null;
  formatted: FormattedExerciseData | null;
  selectedOptionIndex: number | null;
  isSubmitted: boolean;
  progressText: string;
  progressValue: number;
  summary: CheckpointSummary;
  selectOption: (index: number) => void;
  submit: () => void;
  next: () => void;
  retry: () => void;
}

export function useCheckpoint(checkpoint: Checkpoint, direction: CourseDirection): UseCheckpointReturn {
  const [step, setStep] = useState<CheckpointStep>(checkpoint.questions.length > 0 ? 'exercise' : 'result');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const totalQuestions = checkpoint.questions.length;
  const currentQuestion = step === 'exercise' ? (checkpoint.questions[currentIndex] ?? null) : null;

  const formatted = useMemo(
    () => (currentQuestion ? getFormattedExerciseData(currentQuestion.exercise, direction) : null),
    [currentQuestion, direction]
  );

  const selectOption = useCallback(
    (index: number) => {
      if (!isSubmitted) setSelectedOptionIndex(index);
    },
    [isSubmitted]
  );

  const submit = useCallback(() => {
    if (!currentQuestion || selectedOptionIndex === null || isSubmitted) return;
    setIsSubmitted(true);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.canDoId]: selectedOptionIndex === currentQuestion.exercise.correctIndex,
    }));
  }, [currentQuestion, selectedOptionIndex, isSubmitted]);

  const next = useCallback(() => {
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    if (currentIndex + 1 >= totalQuestions) setStep('result');
    else setCurrentIndex(currentIndex + 1);
  }, [currentIndex, totalQuestions]);

  const retry = useCallback(() => {
    setAnswers({});
    setCurrentIndex(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setStep(totalQuestions > 0 ? 'exercise' : 'result');
  }, [totalQuestions]);

  const summary = useMemo(() => summarize(checkpoint, answers), [checkpoint, answers]);

  return {
    step,
    currentIndex,
    totalQuestions,
    currentQuestion,
    formatted,
    selectedOptionIndex,
    isSubmitted,
    progressText: `${Math.min(currentIndex + 1, totalQuestions)}/${totalQuestions}`,
    progressValue: totalQuestions > 0 ? currentIndex / totalQuestions : 0,
    summary,
    selectOption,
    submit,
    next,
    retry,
  };
}
