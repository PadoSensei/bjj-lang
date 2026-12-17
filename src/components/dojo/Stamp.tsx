import React, { useEffect } from 'react';
import { Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOTION, useReduceMotion } from './motion';

export interface StampProps {
  /** Spoken label, for example "Concluído". Required so every use is accessible. */
  accessibilityLabel: string;
  /** Mark shown inside the stamp. */
  mark?: string;
  testID?: string;
}

/**
 * Small red circular mark (like a hanko seal) for completed items.
 * It lands once, shrinking from slightly large (180 ms); with reduced motion it simply appears.
 */
export const Stamp: React.FC<StampProps> = ({ accessibilityLabel, mark = '✓', testID = 'stamp' }) => {
  const reduceMotion = useReduceMotion();
  const scale = useSharedValue(reduceMotion ? 1 : 1.35);
  const opacity = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = 1;
      opacity.value = 1;
      return;
    }
    scale.value = withTiming(1, { duration: MOTION.stamp });
    opacity.value = withTiming(1, { duration: MOTION.stamp });
  }, [reduceMotion, scale, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: scale.value }] }));

  return (
    <Animated.View
      testID={testID}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      className="h-8 w-8 items-center justify-center rounded-full border-2 border-vermilion"
      style={style}
    >
      <Text className="font-body-semibold text-body-sm text-vermilion">{mark}</Text>
    </Animated.View>
  );
};
