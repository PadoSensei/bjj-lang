import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { BeltBadge, Button, Card, Stamp } from '../../../components/dojo';
import { LessonScore } from '../../../types/lesson';
import { pt } from '../../../i18n/pt';

export interface LessonCompletionViewProps {
  lessonTitle: string;
  score: LessonScore;
  onRetry: () => void;
  onReturnToCourse: () => void;
}

export const LessonCompletionView: React.FC<LessonCompletionViewProps> = ({ lessonTitle, score, onRetry, onReturnToCourse }) => {
  return (
    <ScrollView contentContainerClassName="py-4" testID="lesson-completion-view" showsVerticalScrollIndicator={false}>
      <Card className="items-center gap-4 p-6" testID="completion-card">
        <Stamp accessibilityLabel={pt.lesson.complete.badge} testID="completion-stamp" />
        <BeltBadge belt="white" label={pt.lesson.complete.badge} testID="completion-badge" />

        <Text className="text-center font-heading text-h2 text-ink">{lessonTitle}</Text>
        <Text className="text-center font-body text-body text-ink-muted">{pt.lesson.complete.subtitle}</Text>

        <View className="w-full items-center rounded-sm border border-line bg-paper py-4">
          <Text className="font-heading text-[44px] leading-[52px] text-ink" testID="score-percentage">
            {score.percentage}%
          </Text>
          <Text className="mt-1 font-body text-body text-ink-muted" testID="score-fraction">
            {pt.lesson.complete.fraction(score.totalCorrect, score.totalExercises)}
          </Text>
        </View>

        <View className="w-full gap-2 border-t border-line pt-4">
          {score.gradedTotal > 0 ? (
            <View className="flex-row items-center justify-between">
              <Text className="font-body text-body text-ink-muted">{pt.lesson.complete.gradedLabel}</Text>
              <Text className="font-body-semibold text-body text-ink">
                {score.gradedCorrect} / {score.gradedTotal}
              </Text>
            </View>
          ) : null}

          {score.recallTotal > 0 ? (
            <View className="flex-row items-center justify-between">
              <Text className="font-body text-body text-ink-muted">{pt.lesson.complete.recallLabel}</Text>
              <Text className="font-body-semibold text-body text-ink">
                {score.recallCorrect} / {score.recallTotal}
              </Text>
            </View>
          ) : null}
        </View>

        <View className="mt-2 w-full gap-3">
          <Button title={pt.lesson.complete.retry} variant="secondary" onPress={onRetry} testID="retry-lesson-btn" />
          <Button title={pt.common.returnToCourse} variant="primary" onPress={onReturnToCourse} testID="completion-back-btn" />
        </View>
      </Card>
    </ScrollView>
  );
};
