import React from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { cn } from './cn';

export interface DojoCardProps {
  children: React.ReactNode;
  className?: string;
  /** For computed layout such as column widths; colours and borders come from className. */
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
}

const BASE = 'rounded-md border border-line bg-panel p-5';

/** A quiet panel: thin line, no shadow. Pressable when `onPress` is given. */
export const Card: React.FC<DojoCardProps> = ({ children, className, style, onPress, testID, accessibilityLabel }) => {
  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className={cn(BASE, 'active:bg-paper', className)}
        style={style}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View testID={testID} className={cn(BASE, className)} style={style}>
      {children}
    </View>
  );
};
