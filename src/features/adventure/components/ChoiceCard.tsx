/**
 * Adventure choice card (#44).
 *
 * Renders a tappable choice button. After selection, shows Portuguese feedback
 * and a "Continuar" button to advance. Unselected choices are hidden after any
 * choice is made.
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography } from '../../../theme/tokens';
import type { ScenarioChoice } from '../../../domain/content/types';

export interface ChoiceCardProps {
  choices: ScenarioChoice[];
  /** ID of the choice the learner selected (or null if none yet). */
  selectedChoiceId: string | null;
  /** Portuguese feedback to display, or null if no choice has been made yet. */
  feedback: string | null;
  onChoose: (choiceId: string) => void;
  onContinue: () => void;
}

export const ChoiceCard: React.FC<ChoiceCardProps> = ({
  choices,
  selectedChoiceId,
  feedback,
  onChoose,
  onContinue,
}) => {
  const hasChosen = selectedChoiceId !== null;

  return (
    <View style={styles.container} testID="choice-card">
      {/* Choice buttons – hidden after selection, replaced by feedback */}
      {!hasChosen && (
        <View style={styles.choiceList} testID="choice-list">
          {choices.map((choice) => (
            <Pressable
              key={choice.id}
              testID={`choice-btn-${choice.id}`}
              style={styles.choiceButton}
              onPress={() => onChoose(choice.id)}
              accessibilityRole="button"
              accessibilityLabel={choice.text}
            >
              <Text style={styles.choiceText}>{choice.text}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Feedback shown after a choice */}
      {hasChosen && feedback && (
        <View style={styles.feedbackContainer} testID="choice-feedback">
          <Text style={styles.feedbackText} testID="choice-feedback-text">
            {feedback}
          </Text>
          <Button
            title="Continuar"
            onPress={onContinue}
            testID="choice-continue-btn"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  choiceList: {
    gap: spacing.sm,
  },
  choiceButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    borderRadius: 10,
    padding: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  choiceText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
  feedbackContainer: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
  },
  feedbackText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
});
