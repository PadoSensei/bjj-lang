import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { colors, spacing, typography } from '../../../theme/tokens';
import { pt } from '../../../i18n/pt';

export interface ReviewCompletionViewProps {
  totalItemsReviewed: number;
  onReturnToCourse: () => void;
}

export const ReviewCompletionView: React.FC<ReviewCompletionViewProps> = ({
  totalItemsReviewed,
  onReturnToCourse,
}) => {
  return (
    <View style={styles.container} testID="review-completion-view">
      <Card style={styles.card}>
        <Text style={styles.icon}>🥋</Text>
        <Text style={styles.title} testID="review-completion-title">
          {pt.review.complete.title}
        </Text>
        <Text style={styles.description}>{pt.review.complete.body(totalItemsReviewed)}</Text>

        <Button
          title={pt.common.returnToCourse}
          variant="primary"
          onPress={onReturnToCourse}
          testID="review-completion-return-btn"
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
});
