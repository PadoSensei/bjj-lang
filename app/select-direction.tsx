import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCourse } from '../src/context/CourseContext';
import { ScreenContainer } from '../src/components/ui/ScreenContainer';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { colors, spacing, typography } from '../src/theme/tokens';
import { pt } from '../src/i18n/pt';

export default function SelectDirectionScreen() {
  const router = useRouter();
  const { direction, setDirection } = useCourse();

  const handleSelect = (selectedDirection: typeof direction) => {
    setDirection(selectedDirection);
    router.back();
  };

  return (
    <ScreenContainer testID="select-direction-screen">
      <View style={styles.content}>
        <Text style={styles.title}>{pt.selectDirection.title}</Text>
        <Text style={styles.description}>{pt.selectDirection.description}</Text>

        <Card
          style={[
            styles.optionCard,
            direction === 'pt-BR->en' && styles.selectedOptionCard,
          ]}
          onPress={() => handleSelect('pt-BR->en')}
          testID="select-pt-BR->en-card"
          accessibilityLabel={pt.selectDirection.ptToEnA11y}
        >
          <View style={styles.optionHeader}>
            <Text style={styles.flags}>🇧🇷 ➔ 🇺🇸</Text>
            <Text style={styles.optionTitle}>{pt.selectDirection.ptToEnTitle}</Text>
          </View>
          <Text style={styles.optionDescription}>{pt.selectDirection.ptToEnDescription}</Text>
          <Button
            title={direction === 'pt-BR->en' ? pt.selectDirection.active : pt.selectDirection.select}
            variant={direction === 'pt-BR->en' ? 'primary' : 'outline'}
            size="sm"
            onPress={() => handleSelect('pt-BR->en')}
            style={styles.selectBtn}
            testID="select-pt-BR->en-btn"
            accessibilityLabel={pt.selectDirection.selectA11y(pt.selectDirection.ptToEnA11y)}
          />
        </Card>

        <Card
          style={[
            styles.optionCard,
            direction === 'en->pt-BR' && styles.selectedOptionCard,
          ]}
          onPress={() => handleSelect('en->pt-BR')}
          testID="select-en->pt-BR-card"
          accessibilityLabel={pt.selectDirection.enToPtA11y}
        >
          <View style={styles.optionHeader}>
            <Text style={styles.flags}>🇺🇸 ➔ 🇧🇷</Text>
            <Text style={styles.optionTitle}>{pt.selectDirection.enToPtTitle}</Text>
          </View>
          <Text style={styles.optionDescription}>{pt.selectDirection.enToPtDescription}</Text>
          <Button
            title={direction === 'en->pt-BR' ? pt.selectDirection.active : pt.selectDirection.select}
            variant={direction === 'en->pt-BR' ? 'primary' : 'outline'}
            size="sm"
            onPress={() => handleSelect('en->pt-BR')}
            style={styles.selectBtn}
            testID="select-en->pt-BR-btn"
            accessibilityLabel={pt.selectDirection.selectA11y(pt.selectDirection.enToPtA11y)}
          />
        </Card>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  description: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  optionCard: {
    gap: spacing.sm,
  },
  selectedOptionCard: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceHover,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flags: {
    fontSize: typography.fontSize.lg,
  },
  optionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
  optionDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  selectBtn: {
    marginTop: spacing.xs,
    alignSelf: 'flex-start',
  },
});
