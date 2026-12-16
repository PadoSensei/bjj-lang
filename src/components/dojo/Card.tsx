import React from 'react';
import { Pressable, View } from 'react-native';
import { cn } from './cn';

export interface DojoCardProps {
  children: React.ReactNode;
  className?: string;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
}

const BASE = 'rounded-md border border-line bg-panel p-5';

/** A quiet panel: thin line, no shadow. Pressable when `onPress` is given. */
export const Card: React.FC<DojoCardProps> = ({ children, className, onPress, testID, accessibilityLabel }) => {
  if (onPress) {
    return (
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        className={cn(BASE, 'active:bg-paper', className)}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View testID={testID} className={cn(BASE, className)}>
      {children}
    </View>
  );
};
