import React from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NotFoundCard, ScreenContainer, ScreenHeader } from '../../src/components/dojo';
import { useCourse } from '../../src/context/CourseContext';
import { useLesson } from '../../src/features/lesson/useLesson';
import {
  VocabularyView,
  MultipleChoiceView,
  TranslationRecallView,
  LessonCompletionView,
} from '../../src/features/lesson/components';
import { MultipleChoiceExercise, TranslationRecallExercise } from '../../src/types/lesson';
import { pt } from '../../src/i18n/pt';

export default function LessonScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { direction, markLessonComplete } = useCourse();

  const lessonState = useLesson(id, direction, {
    onComplete: (completedLessonId) => {
      markLessonComplete(completedLessonId);
    },
  });

  const handleReturnToCourse = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/');
    }
  };

  if (!lessonState.lesson) {
    return (
      <ScreenContainer testID="lesson-screen-not-found">
        <NotFoundCard
          onReturnToCourse={handleReturnToCourse}
          copy={{ badge: pt.lesson.notFound.badge, title: pt.lesson.notFound.title, body: pt.lesson.notFound.body(id) }}
        />
      </ScreenContainer>
    );
  }

  const localizedTitle =
    direction === 'en->pt-BR'
      ? lessonState.lesson.title.en
      : lessonState.lesson.title.pt;

  const localizedObjective =
    direction === 'en->pt-BR'
      ? lessonState.lesson.objective.en
      : lessonState.lesson.objective.pt;

  return (
    <ScreenContainer testID="lesson-screen">
      <View className="flex-1">
        <ScreenHeader
          title={localizedTitle}
          progressText={lessonState.progressText}
          progressValue={lessonState.progressValue}
          onClose={handleReturnToCourse}
        />

        <View className="mt-1 flex-1">
          {lessonState.step === 'vocabulary' && (
            <VocabularyView
              objective={localizedObjective}
              vocabulary={lessonState.lesson.vocabulary}
              direction={direction}
              onStartExercises={lessonState.startExercises}
            />
          )}

          {lessonState.step === 'exercise' && lessonState.currentExercise && lessonState.formattedExercise && (
            <>
              {lessonState.currentExercise.type === 'multiple-choice' ? (
                <MultipleChoiceView
                  exercise={lessonState.currentExercise as MultipleChoiceExercise}
                  formatted={lessonState.formattedExercise}
                  selectedOptionIndex={lessonState.selectedOptionIndex}
                  isSubmitted={lessonState.isSubmitted}
                  onSelectOption={lessonState.selectOption}
                  onSubmitAnswer={lessonState.submitMultipleChoice}
                  onNext={lessonState.nextStep}
                />
              ) : (
                <TranslationRecallView
                  exercise={lessonState.currentExercise as TranslationRecallExercise}
                  formatted={lessonState.formattedExercise}
                  isAnswerRevealed={lessonState.isAnswerRevealed}
                  isSubmitted={lessonState.isSubmitted}
                  recallRating={lessonState.recallRating}
                  onRevealAnswer={lessonState.revealRecallAnswer}
                  onSubmitRating={lessonState.submitRecallRating}
                  onNext={lessonState.nextStep}
                />
              )}
            </>
          )}

          {lessonState.step === 'completion' && (
            <LessonCompletionView
              lessonTitle={localizedTitle}
              score={lessonState.score}
              onRetry={lessonState.retryLesson}
              onReturnToCourse={handleReturnToCourse}
            />
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
