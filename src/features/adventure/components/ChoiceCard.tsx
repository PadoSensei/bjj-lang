/**
 * Adventure choice card (#44).
 *
 * Renders a tappable choice button (dojo style, UI-9: thin outline, 48dp, no colour-only state). After selection, shows Portuguese feedback
 * and a "Continuar" button to advance. Unselected choices are hidden after any
 * choice is made.
 */
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Button } from '../../../components/dojo';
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

/** Choices are at least 48dp tall. */
const CHOICE_STYLE = { minHeight: 48 } as const;

export const ChoiceCard: React.FC<ChoiceCardProps> = ({ choices, selectedChoiceId, feedback, onChoose, onContinue }) => {
  const hasChosen = selectedChoiceId !== null;

  return (
    <View className="gap-3" testID="choice-card">
      {/* Choice buttons – hidden after selection, replaced by feedback */}
      {!hasChosen && (
        <View className="gap-2" testID="choice-list">
          {choices.map((choice) => (
            <Pressable
              key={choice.id}
              testID={`choice-btn-${choice.id}`}
              className="justify-center rounded-sm border border-ink bg-transparent px-4 py-3 active:bg-line"
              style={CHOICE_STYLE}
              onPress={() => onChoose(choice.id)}
              accessibilityRole="button"
              accessibilityLabel={choice.text}
            >
              <Text className="font-body text-body-lg text-ink">{choice.text}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Feedback shown after a choice */}
      {hasChosen && feedback && (
        <View className="gap-4 rounded-md border border-line bg-panel p-4" testID="choice-feedback">
          <Text className="font-body text-body-lg text-ink" testID="choice-feedback-text">
            {feedback}
          </Text>
          <Button title="Continuar" onPress={onContinue} testID="choice-continue-btn" />
        </View>
      )}
    </View>
  );
};
