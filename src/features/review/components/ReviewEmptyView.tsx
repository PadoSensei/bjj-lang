import React from 'react';
import { Text, View } from 'react-native';
import { Button, Card } from '../../../components/dojo';
import { pt } from '../../../i18n/pt';

export interface ReviewEmptyViewProps {
  nextReviewTimestamp: number | null;
  onReturnToCourse: () => void;
}

export function formatNextReviewTime(nextTimestamp: number | null, now: number = Date.now()): string {
  if (!nextTimestamp) {
    return pt.review.empty.noneScheduled;
  }

  const diffMs = nextTimestamp - now;
  if (diffMs <= 0) {
    return pt.review.empty.readyNow;
  }

  const diffMinutes = Math.ceil(diffMs / (60 * 1000));
  if (diffMinutes < 60) {
    return pt.review.empty.inMinutes(diffMinutes);
  }

  const diffHours = Math.ceil(diffMs / (60 * 60 * 1000));
  if (diffHours < 24) {
    return pt.review.empty.inHours(diffHours);
  }

  const dateStr = new Date(nextTimestamp).toLocaleDateString('pt-BR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  return pt.review.empty.onDate(dateStr);
}

export const ReviewEmptyView: React.FC<ReviewEmptyViewProps> = ({ nextReviewTimestamp, onReturnToCourse }) => {
  const nextReviewMessage = formatNextReviewTime(nextReviewTimestamp);

  return (
    <View className="flex-1 justify-center py-8" testID="review-empty-view">
      <Card className="items-center gap-4 p-6">
        <Text className="text-center font-heading text-h2 text-ink" testID="review-empty-title">
          {pt.review.empty.title}
        </Text>
        <Text className="text-center font-body text-body text-ink-muted">{pt.review.empty.body}</Text>

        <View className="w-full items-center rounded-sm border border-line bg-paper p-4" testID="next-review-info-box">
          <Text className="text-center font-body-semibold text-body-sm text-ink" testID="next-review-info-text">
            {nextReviewMessage}
          </Text>
        </View>

        <Button title={pt.common.returnToCourse} variant="primary" onPress={onReturnToCourse} testID="review-empty-return-btn" className="self-stretch" />
      </Card>
    </View>
  );
};
