import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { pt } from '../../../i18n/pt';

/**
 * Shown while stored progress is loading, so a reload or deep link to the
 * review screen never flashes the empty ("Tudo em dia!") state by mistake.
 */
export const ReviewLoadingView: React.FC = () => (
  <View
    className="flex-1 items-center justify-center gap-4 py-8"
    testID="review-loading"
    accessibilityRole="progressbar"
    accessibilityLabel={pt.review.loading}
  >
    <ActivityIndicator size="large" color="#1B1B1B" />
    <Text className="text-center font-body text-body text-ink-muted">{pt.review.loading}</Text>
  </View>
);
