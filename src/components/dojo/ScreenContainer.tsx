import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '../../theme/tokens';
import { BREAKPOINTS, useResponsive } from '../../theme/responsive';

export interface DojoScreenContainerProps {
  children: React.ReactNode;
  testID?: string;
}

/** Horizontal padding by width: under 390dp 12, 390 to 767dp 16, 768dp and up 24. */
export function screenPadding(width: number): number {
  return width >= BREAKPOINTS.xl ? spacing.xl : width >= BREAKPOINTS.md ? spacing.lg : spacing.md;
}

/** Paper-coloured screen with safe-area handling and responsive padding. */
export const ScreenContainer: React.FC<DojoScreenContainerProps> = ({ children, testID = 'screen-container' }) => {
  const { width } = useResponsive();
  return (
    <SafeAreaView className="flex-1 bg-paper" testID={testID}>
      <View className="flex-1 bg-paper py-3" style={{ paddingHorizontal: screenPadding(width) }}>
        {children}
      </View>
    </SafeAreaView>
  );
};
