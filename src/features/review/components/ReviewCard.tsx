import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { Button, Card } from '../../../components/dojo';
import { FormattedReviewItem } from '../reviewScheduler';
import { ReviewOutcome } from '../../../types/review';
import { pt } from '../../../i18n/pt';
import { ContextualVocabularyView } from '../../vocabulary/components/ContextualVocabularyView';
import type { EncounterSource } from '../../../types/encounter';

/** Where the word was met, in the learner's language. */
const SOURCE_LABELS: Record<EncounterSource, string> = pt.review.sources;

export interface ReviewCardProps {
  formattedItem: FormattedReviewItem;
  isAnswerRevealed: boolean;
  isSubmitted: boolean;
  lastOutcome: ReviewOutcome | null;
  onRevealAnswer: () => void;
  onSubmitOutcome: (outcome: ReviewOutcome) => void;
  onNext: () => void;
}

/** Flashcard in the dojo style (UI-10): prompt on paper, answer in a thin-lined panel. */
export const ReviewCard: React.FC<ReviewCardProps> = ({
  formattedItem,
  isAnswerRevealed,
  isSubmitted,
  lastOutcome,
  onRevealAnswer,
  onSubmitOutcome,
  onNext,
}) => {
  return (
    <ScrollView
      contentContainerClassName="gap-4 py-2"
      testID="review-card-container"
      showsVerticalScrollIndicator={false}
    >
      <Card className="items-center gap-2 p-6" testID="review-prompt-card">
        <View className="flex-row items-center justify-between self-stretch">
          <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.review.badge}</Text>
          {formattedItem.source ? (
            <Text className="font-body text-body-sm text-ink-muted" testID="review-source-label">
              {SOURCE_LABELS[formattedItem.source]}
            </Text>
          ) : null}
        </View>
        <Text className="my-2 text-center font-heading text-h1 text-ink" testID="review-prompt-text">
          {formattedItem.promptTerm}
        </Text>
        <Text className="text-center font-body text-body-sm text-ink-muted">{pt.common.recallHint}</Text>
      </Card>

      {!isAnswerRevealed ? (
        <Button title={pt.common.showAnswer} variant="secondary" onPress={onRevealAnswer} testID="review-show-answer-btn" />
      ) : (
        <Card className="gap-4 p-5" testID="review-revealed-card">
          <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.review.answerLabel}</Text>
          <Text className="font-heading text-h2 text-ink" testID="review-target-term-text">
            {formattedItem.targetTerm}
          </Text>

          {formattedItem.phonetic ? (
            <View className="flex-row items-center gap-2">
              <Text className="font-body text-body-sm text-ink-muted">{pt.review.pronunciation}</Text>
              <Text className="font-body-semibold text-body-sm text-ink" testID="review-phonetic-text">
                [{formattedItem.phonetic}]
              </Text>
            </View>
          ) : null}

          {formattedItem.rawVocab ? (
            <ContextualVocabularyView
              vocab={formattedItem.rawVocab}
              showTermHeader={false}
              explanation={formattedItem.helpTextPt}
              explanationLabel={pt.review.explanation}
              testID="review-contextual-vocab"
            />
          ) : formattedItem.contextText || formattedItem.examplePt ? (
            <ContextualVocabularyView
              vocab={{
                id: formattedItem.vocabId,
                termPt: formattedItem.promptTerm,
                termEn: formattedItem.targetTerm,
                context: formattedItem.contextText
                  ? { pt: formattedItem.contextText, en: formattedItem.contextText }
                  : undefined,
                examplePt: formattedItem.examplePt,
                exampleEn: formattedItem.exampleEn,
              }}
              showTermHeader={false}
              explanation={formattedItem.helpTextPt}
              explanationLabel={pt.review.explanation}
              testID="review-contextual-vocab"
            />
          ) : null}

          {!isSubmitted ? (
            <View className="gap-3 border-t border-line pt-4">
              <Text className="font-body-semibold text-body text-ink">{pt.review.didYouRemember}</Text>
              <View className="gap-3">
                <Button
                  title={pt.common.needsPractice}
                  variant="secondary"
                  onPress={() => onSubmitOutcome('needs-practice')}
                  testID="review-needs-practice-btn"
                />
                <Button
                  title={pt.review.remembered}
                  variant="primary"
                  onPress={() => onSubmitOutcome('remembered')}
                  testID="review-remembered-btn"
                />
              </View>
            </View>
          ) : (
            <View className="gap-3 border-t border-line pt-4">
              <Text className="font-body-semibold text-body text-success" testID="review-feedback-text">
                {lastOutcome === 'remembered' ? pt.review.recordedRemembered : pt.review.recordedNeedsPractice}
              </Text>
              <Button title={pt.common.continue} variant="primary" onPress={onNext} testID="review-continue-btn" />
            </View>
          )}
        </Card>
      )}
    </ScrollView>
  );
};
