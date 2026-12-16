import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { pt } from '../../../i18n/pt';

/** Smallest touch target: 44pt on iOS, 48dp on Android, so use 48 for both. */
export const MIN_TOUCH_TARGET = 48;

export interface TappableTokenProps {
  text: string;
  itemId: string;
  onPress: (itemId: string) => void;
  testID?: string;
}

/** A story word with an item ID: tapping it opens its meaning. Ink, semi-bold and underlined. */
export const TappableToken: React.FC<TappableTokenProps> = ({ text, itemId, onPress, testID }) => (
  <Pressable
    onPress={() => onPress(itemId)}
    accessibilityRole="button"
    accessibilityLabel={pt.reader.tokenA11y(text)}
    testID={testID}
    className="items-center justify-center active:opacity-60"
    style={styles.target}
  >
    <Text className="font-body-semibold text-[22px] text-ink underline">{text}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  target: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: 2,
  },
});
