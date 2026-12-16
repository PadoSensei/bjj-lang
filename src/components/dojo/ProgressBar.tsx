import React from 'react';
import { Text, View } from 'react-native';

export interface DojoProgressBarProps {
  /** 0 to 1 (or 0 to 100). */
  progress: number;
  showPercentage?: boolean;
  testID?: string;
}

export function normalizeProgress(progress: number): number {
  return Math.min(Math.max(progress > 1 ? progress / 100 : progress, 0), 1);
}

/** A thin 2px line filled in ink. Same props and testIDs as the older `ProgressBar`. */
export const ProgressBar: React.FC<DojoProgressBarProps> = ({ progress, showPercentage = false, testID = 'progress-bar' }) => {
  const value = normalizeProgress(progress);
  const percentage = `${Math.round(value * 100)}%`;

  return (
    <View className="flex-row items-center gap-2" testID={testID}>
      <View
        className="h-[2px] flex-1 overflow-hidden bg-line"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      >
        <View className="h-full bg-ink" style={{ width: `${value * 100}%` }} testID={`${testID}-fill`} />
      </View>
      {showPercentage && (
        <Text className="min-w-[32px] text-right font-body text-body-sm text-ink-muted" testID={`${testID}-percentage`}>
          {percentage}
        </Text>
      )}
    </View>
  );
};
