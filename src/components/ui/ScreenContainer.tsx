import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../../theme/tokens';
import { useResponsive, BREAKPOINTS } from '../../theme/responsive';

export interface ScreenContainerProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  style,
  testID = 'screen-container',
}) => {
  const { width } = useResponsive();

  // Responsive horizontal padding:
  //   < 390 dp (small phones) → md (12)
  //   390–767 dp (typical phones) → lg (16)
  //   ≥ 768 dp (tablets) → xl (24)
  const paddingHorizontal =
    width >= BREAKPOINTS.xl
      ? spacing.xl
      : width >= BREAKPOINTS.md
        ? spacing.lg
        : spacing.md;

  return (
    <SafeAreaView style={styles.safeArea} testID={testID}>
      <View style={[styles.container, { paddingHorizontal }, style]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingVertical: spacing.md,
  },
});
