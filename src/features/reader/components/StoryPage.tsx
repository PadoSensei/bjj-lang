import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StoryToken } from '../../../domain/content/types';
import { colors, spacing, typography } from '../../../theme/tokens';
import { MIN_TOUCH_TARGET, TappableToken } from './TappableToken';

export interface StoryPageProps {
  pageId: string;
  tokens: StoryToken[];
  onTokenPress: (itemId: string) => void;
}

/** Punctuation attaches to the word before it, without a space. */
const isPunctuation = (text: string) => /^[.,!?;:]+$/.test(text);

/** Group each word with the punctuation after it, so "!" never wraps onto a line alone. */
function groupWords(tokens: StoryToken[]): { token: StoryToken; index: number }[][] {
  const groups: { token: StoryToken; index: number }[][] = [];
  tokens.forEach((token, index) => {
    const last = groups[groups.length - 1];
    if (last && isPunctuation(token.text)) {
      last.push({ token, index });
    } else {
      groups.push([{ token, index }]);
    }
  });
  return groups;
}

/** One page of a story: plain words, and tappable words for items with an ID. */
export const StoryPage: React.FC<StoryPageProps> = ({ pageId, tokens, onTokenPress }) => (
  <View style={styles.page} testID="reader-page-text">
    {groupWords(tokens).map((group, groupIndex) => (
      <View key={`${pageId}-${group[0].index}`} style={[styles.slot, groupIndex > 0 && styles.spaced]}>
        {group.map(({ token, index }) =>
          token.itemId ? (
            <TappableToken
              key={index}
              text={token.text}
              itemId={token.itemId}
              onPress={onTokenPress}
              testID={`token-${pageId}-${index}`}
            />
          ) : (
            <Text key={index} style={styles.word}>
              {token.text}
            </Text>
          )
        )}
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  slot: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
  },
  spaced: {
    marginLeft: spacing.xs,
  },
  word: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.xl,
  },
});
