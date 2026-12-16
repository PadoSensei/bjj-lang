import React from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Stamp } from '../../../components/dojo';
import { pt } from '../../../i18n/pt';

export interface ReviewCompletionViewProps {
  totalItemsReviewed: number;
  onReturnToCourse: () => void;
}

export const ReviewCompletionView: React.FC<ReviewCompletionViewProps> = ({ totalItemsReviewed, onReturnToCourse }) => (
  <View className="flex-1 justify-center py-8" testID="review-completion-view">
    <Card className="items-center gap-4 p-6">
      <Stamp accessibilityLabel={pt.review.complete.title} testID="review-completion-stamp" />
      <Text className="text-center font-heading text-h2 text-ink" testID="review-completion-title">
        {pt.review.complete.title}
      </Text>
      <Text className="text-center font-body text-body text-ink-muted">{pt.review.complete.body(totalItemsReviewed)}</Text>
      <Button title={pt.common.returnToCourse} variant="primary" onPress={onReturnToCourse} testID="review-completion-return-btn" className="self-stretch" />
    </Card>
  </View>
);
