import React from 'react';
import { Text, View } from 'react-native';
import { pt } from '../../i18n/pt';
import { Button } from './Button';
import { Card } from './Card';

export interface NotFoundCardProps {
  copy: { badge: string; title: string; body: string };
  onReturnToCourse: () => void;
  testID?: string;
}

/** "This content was not found" card. Same testIDs as `LessonNotFoundView`. */
export const NotFoundCard: React.FC<NotFoundCardProps> = ({ copy, onReturnToCourse, testID = 'lesson-not-found-view' }) => (
  <View className="flex-1 justify-center" testID={testID}>
    <Card className="items-center gap-4 p-6" testID="lesson-not-found-card">
      <View className="rounded-sm border border-vermilion px-3 py-1">
        <Text className="font-body-semibold text-body-sm text-vermilion">{copy.badge}</Text>
      </View>
      <Text className="text-center font-heading text-h2 text-ink" testID="not-found-title">
        {copy.title}
      </Text>
      <Text className="text-center font-body text-body text-ink-muted">{copy.body}</Text>
      <Button title={pt.common.returnToCourse} onPress={onReturnToCourse} testID="not-found-back-btn" />
    </Card>
  </View>
);
