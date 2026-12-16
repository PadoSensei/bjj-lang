import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { Button, Card } from '../../../components/dojo';
import { FormattedExerciseData } from '../useLesson';
import { SelfRating, TranslationRecallExercise } from '../../../types/lesson';
import { pt } from '../../../i18n/pt';
import { ContextualVocabularyView } from '../../vocabulary/components/ContextualVocabularyView';

export interface TranslationRecallViewProps {
  exercise: TranslationRecallExercise;
  formatted: FormattedExerciseData;
  isAnswerRevealed: boolean;
  isSubmitted: boolean;
  recallRating: SelfRating | null;
  onRevealAnswer: () => void;
  onSubmitRating: (rating: SelfRating) => void;
  onNext: () => void;
}

export const TranslationRecallView: React.FC<TranslationRecallViewProps> = ({
  formatted,
  isAnswerRevealed,
  isSubmitted,
  recallRating,
  onRevealAnswer,
  onSubmitRating,
  onNext,
}) => {
  return (
    <ScrollView contentContainerClassName="gap-4 py-2" testID="translation-recall-view" showsVerticalScrollIndicator={false}>
      <Card className="items-center gap-2 p-6" testID="recall-prompt-card">
        <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.lesson.recall.badge}</Text>
        <Text className="my-2 text-center font-heading text-h1 text-ink" testID="recall-prompt-text">
          {formatted.promptText}
        </Text>
        <Text className="text-center font-body text-body-sm text-ink-muted">{pt.common.recallHint}</Text>
      </Card>

      {!isAnswerRevealed ? (
        <Button title={pt.common.showAnswer} variant="secondary" onPress={onRevealAnswer} testID="show-answer-btn" />
      ) : (
        <Card className="gap-4 p-5" testID="revealed-answer-card">
          <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.lesson.recall.answerLabel}</Text>
          <Text className="font-heading text-h2 text-ink" testID="target-answer-text">
            {formatted.targetAnswerText}
          </Text>

          {formatted.explanationText ? (
            <Text className="font-body text-body text-ink-muted">{formatted.explanationText}</Text>
          ) : null}

          {formatted.matchedVocab ? (
            <ContextualVocabularyView vocab={formatted.matchedVocab} showTermHeader={false} testID="recall-contextual-vocab" />
          ) : null}

          {!isSubmitted ? (
            <View className="gap-3 border-t border-line pt-4">
              <Text className="font-body-semibold text-body text-ink">{pt.lesson.recall.howWasIt}</Text>
              <View className="gap-3">
                <Button
                  title={pt.common.needsPractice}
                  variant="secondary"
                  onPress={() => onSubmitRating('needs-practice')}
                  testID="rate-needs-practice-btn"
                />
                <Button title={pt.lesson.recall.gotIt} variant="primary" onPress={() => onSubmitRating('correct')} testID="rate-correct-btn" />
              </View>
            </View>
          ) : (
            <View className="gap-3 border-t border-line pt-4">
              <Text className="font-body-semibold text-body text-ink" testID="recorded-rating-text">
                {recallRating === 'correct' ? pt.lesson.recall.recordedGotIt : pt.lesson.recall.recordedNeedsPractice}
              </Text>
              <Button title={pt.common.continue} variant="primary" onPress={onNext} testID="recall-continue-btn" />
            </View>
          )}
        </Card>
      )}
    </ScrollView>
  );
};
