import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { CourseDirection } from '../../../domain/direction';
import { pt } from '../../../i18n/pt';

/** The two flashcard decks, named as the learner sees them (ADR-009). */
export const DECK_OPTIONS: { direction: CourseDirection; label: string; testID: string }[] = [
  { direction: 'pt-BR->en', label: 'Português → English', testID: 'deck-toggle-pt-en' },
  { direction: 'en->pt-BR', label: 'English → Português', testID: 'deck-toggle-en-pt' },
];

export interface DeckToggleProps {
  selected: CourseDirection;
  /** A number shown on each deck, such as cards due or history entries. */
  dueCounts: Record<CourseDirection, number>;
  onSelect: (direction: CourseDirection) => void;
  /** How the count is read out to screen readers. */
  countLabel?: string;
}

const OPTION_STYLE = { minHeight: 48 } as const;

/** Deck tabs in the dojo style: the selected deck is filled ink, the other a thin outline. */
export const DeckToggle: React.FC<DeckToggleProps> = ({ selected, dueCounts, onSelect, countLabel = pt.decks.dueCountLabel }) => (
  <View className="mb-4 flex-row gap-2" accessibilityRole="tablist" testID="deck-toggle">
    {DECK_OPTIONS.map(({ direction, label, testID }) => {
      const isSelected = direction === selected;
      const text = isSelected ? 'text-paper' : 'text-ink';
      return (
        <Pressable
          key={direction}
          testID={testID}
          accessibilityRole="tab"
          accessibilityState={{ selected: isSelected }}
          accessibilityLabel={`${label}, ${dueCounts[direction]} ${countLabel}`}
          onPress={() => {
            if (!isSelected) onSelect(direction);
          }}
          className={`flex-1 flex-row items-center justify-between rounded-sm border border-ink px-3 ${isSelected ? 'bg-ink' : 'bg-transparent active:bg-line'}`}
          style={OPTION_STYLE}
        >
          <Text className={`shrink font-body-semibold text-body-sm ${text}`} testID={`${testID}-label`}>
            {label}
          </Text>
          <Text className={`ml-2 font-body-semibold text-body-sm ${text}`} testID={`${testID}-count`}>
            {dueCounts[direction]}
          </Text>
        </Pressable>
      );
    })}
  </View>
);
