import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { pt } from '../../i18n/pt';
import { ProgressBar } from './ProgressBar';

export interface ScreenHeaderProps {
  title: string;
  progressText: string;
  /** 0 to 1. */
  progressValue: number;
  onClose: () => void;
  testID?: string;
}

/** Close button, title, step text and a thin progress line. Same testIDs as `LessonHeader`. */
export const ScreenHeader: React.FC<ScreenHeaderProps> = ({ title, progressText, progressValue, onClose, testID = 'lesson-header' }) => (
  <View className="gap-2 pb-3" testID={testID}>
    <View className="flex-row items-center gap-3">
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={pt.common.closeA11y}
        testID="lesson-close-btn"
        className="items-center justify-center rounded-sm border border-line active:bg-line"
        style={{ width: 44, height: 44 }}
      >
        <Text className="font-body-semibold text-body text-ink">✕</Text>
      </Pressable>

      <View className="flex-1">
        <Text className="font-heading text-h3 text-ink" numberOfLines={1}>
          {title}
        </Text>
        <Text className="font-body text-body-sm text-ink-muted" testID="lesson-step-text">
          {progressText}
        </Text>
      </View>
    </View>

    <ProgressBar progress={progressValue} testID="lesson-progress-bar" />
  </View>
);
