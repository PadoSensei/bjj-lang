import React from 'react';
import { Text, View } from 'react-native';

export interface StampProps {
  /** Spoken label, for example "Concluído". Required so every use is accessible. */
  accessibilityLabel: string;
  /** Mark shown inside the stamp. */
  mark?: string;
  testID?: string;
}

/** Small red circular mark (like a hanko seal) for completed items. */
export const Stamp: React.FC<StampProps> = ({ accessibilityLabel, mark = '✓', testID = 'stamp' }) => (
  <View
    testID={testID}
    accessibilityRole="image"
    accessibilityLabel={accessibilityLabel}
    className="h-8 w-8 items-center justify-center rounded-full border-2 border-vermilion"
  >
    <Text className="font-body-semibold text-body-sm text-vermilion">{mark}</Text>
  </View>
);
