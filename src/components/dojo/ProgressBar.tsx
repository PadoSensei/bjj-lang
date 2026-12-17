import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOTION, useReduceMotion } from './motion';

export interface DojoProgressBarProps {
  /** 0 to 1 (or 0 to 100). */
  progress: number;
  showPercentage?: boolean;
  testID?: string;
}

/** Same value as `ink` in tailwind.config.js (inline because Animated styles bypass classes). */
const INK = '#1B1B1B';

export function normalizeProgress(progress: number): number {
  return Math.min(Math.max(progress > 1 ? progress / 100 : progress, 0), 1);
}

/**
 * A thin 2px line filled in ink. The fill glides to a new value (220 ms) and jumps when
 * the system asks for reduced motion. It does not animate on first render.
 */
export const ProgressBar: React.FC<DojoProgressBarProps> = ({ progress, showPercentage = false, testID = 'progress-bar' }) => {
  const value = normalizeProgress(progress);
  const percentage = `${Math.round(value * 100)}%`;
  const reduceMotion = useReduceMotion();
  const fill = useSharedValue(value);

  useEffect(() => {
    fill.value = reduceMotion ? value : withTiming(value, { duration: MOTION.base });
  }, [value, reduceMotion, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View className="flex-row items-center gap-2" testID={testID}>
      <View
        className="h-[2px] flex-1 overflow-hidden bg-line"
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      >
        <Animated.View style={[{ height: '100%', backgroundColor: INK }, fillStyle]} testID={`${testID}-fill`} />
      </View>
      {showPercentage && (
        <Text className="min-w-[32px] text-right font-body text-body-sm text-ink-muted" testID={`${testID}-percentage`}>
          {percentage}
        </Text>
      )}
    </View>
  );
};
