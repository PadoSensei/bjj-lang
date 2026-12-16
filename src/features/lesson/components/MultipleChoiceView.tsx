import React from 'react';
import { Text, View, Pressable, ScrollView } from 'react-native';
import { Button, Card } from '../../../components/dojo';
import { FormattedExerciseData } from '../useLesson';
import { MultipleChoiceExercise } from '../../../types/lesson';
import { pt } from '../../../i18n/pt';
import { ContextualVocabularyView } from '../../vocabulary/components/ContextualVocabularyView';

/** Options are at least 52dp tall. */
const OPTION_STYLE = { minHeight: 52 } as const;

export interface MultipleChoiceViewProps {
  exercise: MultipleChoiceExercise;
  formatted: FormattedExerciseData;
  selectedOptionIndex: number | null;
  isSubmitted: boolean;
  onSelectOption: (index: number) => void;
  onSubmitAnswer: () => void;
  onNext: () => void;
}

export const MultipleChoiceView: React.FC<MultipleChoiceViewProps> = ({
  exercise,
  formatted,
  selectedOptionIndex,
  isSubmitted,
  onSelectOption,
  onSubmitAnswer,
  onNext,
}) => {
  const options = formatted.optionsText || [];
  const isCorrect =
    isSubmitted && selectedOptionIndex === exercise.correctIndex;

  return (
    <ScrollView contentContainerClassName="gap-4 py-2" testID="multiple-choice-view" showsVerticalScrollIndicator={false}>
      <Card className="gap-2 p-5" testID="mc-prompt-card">
        <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-vermilion">{pt.lesson.multipleChoice.badge}</Text>
        <Text className="font-heading text-h2 text-ink" testID="mc-prompt-text">
          {formatted.promptText}
        </Text>
      </Card>

      <View className="gap-3">
        {options.map((optionText, idx) => {
          const isSelected = selectedOptionIndex === idx;
          const isCorrectOption = isSubmitted && idx === exercise.correctIndex;
          const isWrongPick = isSubmitted && isSelected && !isCorrectOption;

          // State is shown by border weight, a filled tile and the ✓ / ✕ words, never by colour alone.
          let tile = 'border-line bg-panel active:bg-line';
          let text = 'text-ink';
          if (isCorrectOption) tile = 'border-2 border-success bg-panel';
          else if (isWrongPick) tile = 'border-2 border-vermilion bg-panel';
          else if (isSubmitted) tile = 'border-line bg-panel opacity-50';
          else if (isSelected) {
            tile = 'border-ink bg-ink';
            text = 'text-paper';
          }

          return (
            <Pressable
              key={idx}
              onPress={() => onSelectOption(idx)}
              disabled={isSubmitted}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected, disabled: isSubmitted }}
              accessibilityLabel={pt.lesson.multipleChoice.optionA11y(idx + 1, optionText)}
              testID={`mc-option-${idx}`}
              className={`flex-row items-center gap-3 rounded-sm border px-4 py-3 ${tile}`}
              style={OPTION_STYLE}
            >
              <Text className={`font-body-semibold text-body ${text}`}>{String.fromCharCode(65 + idx)}</Text>
              <Text className={`flex-1 font-body text-body-lg ${text}`}>{optionText}</Text>
              {isCorrectOption ? (
                <Text className="font-body-semibold text-body-sm text-success">{pt.lesson.multipleChoice.optionCorrect}</Text>
              ) : isWrongPick ? (
                <Text className="font-body-semibold text-body-sm text-vermilion">{pt.lesson.multipleChoice.optionIncorrect}</Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {isSubmitted ? (
        <Card className="gap-3 p-4" testID="mc-feedback-card">
          <Text className={`font-heading text-h3 ${isCorrect ? 'text-success' : 'text-vermilion'}`} testID="mc-feedback-title">
            {isCorrect ? pt.lesson.multipleChoice.feedbackCorrect : pt.lesson.multipleChoice.feedbackIncorrect}
          </Text>
          {!isCorrect ? (
            <Text className="font-body-semibold text-body text-ink">
              {pt.lesson.multipleChoice.correctAnswer(options[exercise.correctIndex])}
            </Text>
          ) : null}
          {formatted.explanationText ? (
            <Text className="font-body text-body text-ink-muted">{formatted.explanationText}</Text>
          ) : null}
          {formatted.matchedVocab ? (
            <ContextualVocabularyView vocab={formatted.matchedVocab} showTermHeader={false} testID="mc-contextual-vocab" />
          ) : null}
          <Button title={pt.common.continue} variant="primary" onPress={onNext} testID="mc-continue-btn" />
        </Card>
      ) : (
        <Button
          title={pt.lesson.multipleChoice.check}
          variant="primary"
          disabled={selectedOptionIndex === null}
          onPress={onSubmitAnswer}
          testID="mc-check-btn"
        />
      )}
    </ScrollView>
  );
};
