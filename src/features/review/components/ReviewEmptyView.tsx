import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography } from '../../../theme/tokens';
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

export const ReviewEmptyView: React.FC<ReviewEmptyViewProps> = ({
  nextReviewTimestamp,
  onReturnToCourse,
}) => {
  const nextReviewMessage = formatNextReviewTime(nextReviewTimestamp);

  return (
    <View style={styles.container} testID="review-empty-view">
      <Card style={styles.card}>
        <Text style={styles.icon}>🎉</Text>
        <Text style={styles.title} testID="review-empty-title">
          {pt.review.empty.title}
        </Text>
        <Text style={styles.description}>{pt.review.empty.body}</Text>

        <View style={styles.nextInfoBox} testID="next-review-info-box">
          <Text style={styles.nextInfoText} testID="next-review-info-text">
            {nextReviewMessage}
          </Text>
        </View>

        <Button
          title={pt.common.returnToCourse}
          variant="primary"
          onPress={onReturnToCourse}
          testID="review-empty-return-btn"
        />
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  card: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  icon: {
    fontSize: 48,
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  nextInfoBox: {
    backgroundColor: colors.surfaceHover,
    padding: spacing.md,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    marginVertical: spacing.xs,
  },
  nextInfoText: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'center',
  },
});
