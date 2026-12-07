/**
 * Sentence-builder exercise view (#43).
 *
 * Layout:
 *   Prompt → placed-tile tray → tile bank → Verificar / Próxima button
 *
 * Portuguese UI strings are inline here (no pt.ts section for games yet).
 */
import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { colors, spacing, typography } from '../../../theme/tokens';
import type { SentenceBuilderExercise } from '../../../types/games';

export interface SentenceBuilderViewProps {
  exercise: SentenceBuilderExercise;
  bankTiles: string[];
  placedTiles: string[];
  isSubmitted: boolean;
  isCorrect: boolean | null;
  correctSentence: string;
  progressText: string;
  onPlaceTile: (tile: string) => void;
  onRemoveTile: (index: number) => void;
  onSubmit: () => void;
  onNext: () => void;
}

export const SentenceBuilderView: React.FC<SentenceBuilderViewProps> = ({
  exercise,
  bankTiles,
  placedTiles,
  isSubmitted,
  isCorrect,
  correctSentence,
  progressText,
  onPlaceTile,
  onRemoveTile,
  onSubmit,
  onNext,
}) => {
  const canSubmit = !isSubmitted && placedTiles.length > 0;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      testID="sentence-builder-view"
    >
      {/* Progress */}
      {progressText ? (
        <Text style={styles.progress} testID="sb-progress">
          {progressText}
        </Text>
      ) : null}

      {/* Prompt */}
      <Card style={styles.promptCard} testID="sb-prompt-card">
        <Text style={styles.badge}>Ordem das palavras</Text>
        <Text style={styles.promptText} testID="sb-prompt-text">
          {exercise.prompt.pt}
        </Text>
      </Card>

      {/* Placed-tile tray */}
      <View style={styles.tray} testID="sb-tray">
        {placedTiles.length === 0 ? (
          <Text style={styles.trayPlaceholder}>Toque nas palavras para montá-las aqui</Text>
        ) : (
          <View style={styles.tileRow}>
            {placedTiles.map((tile, idx) => (
              <Pressable
                key={`placed-${idx}`}
                testID={`sb-placed-tile-${idx}`}
                style={[styles.tile, styles.tilePlaced, isSubmitted && styles.tileDisabled]}
                onPress={() => !isSubmitted && onRemoveTile(idx)}
                accessibilityLabel={`${tile}, toque para remover`}
                accessibilityRole="button"
              >
                <Text style={styles.tileText}>{tile}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Feedback */}
      {isSubmitted && (
        <View
          style={[styles.feedback, isCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect]}
          testID="sb-feedback"
        >
          <Text style={styles.feedbackTitle} testID="sb-feedback-title">
            {isCorrect ? 'Correto!' : 'Quase!'}
          </Text>
          {!isCorrect && (
            <Text style={styles.feedbackSentence} testID="sb-correct-sentence">
              {correctSentence}
            </Text>
          )}
        </View>
      )}

      {/* Tile bank */}
      <View style={styles.bank} testID="sb-bank">
        <View style={styles.tileRow}>
          {bankTiles.map((tile, idx) => (
            <Pressable
              key={`bank-${idx}-${tile}`}
              testID={`sb-bank-tile-${idx}`}
              style={[styles.tile, styles.tileBank, isSubmitted && styles.tileDisabled]}
              onPress={() => !isSubmitted && onPlaceTile(tile)}
              accessibilityLabel={`${tile}, toque para selecionar`}
              accessibilityRole="button"
              disabled={isSubmitted}
            >
              <Text style={styles.tileText}>{tile}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Action button */}
      {!isSubmitted ? (
        <Button
          title="Verificar"
          onPress={onSubmit}
          disabled={!canSubmit}
          testID="sb-submit-btn"
        />
      ) : (
        <Button title="Próxima" onPress={onNext} testID="sb-next-btn" />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  progress: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  promptCard: {
    padding: spacing.lg,
  },
  badge: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  promptText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
  tray: {
    minHeight: 72,
    borderWidth: 2,
    borderColor: colors.surfaceBorder,
    borderRadius: 12,
    borderStyle: 'dashed',
    padding: spacing.sm,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  trayPlaceholder: {
    fontSize: typography.fontSize.xs,
    color: colors.textMuted,
    alignSelf: 'center',
  },
  tileRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tilePlaced: {
    backgroundColor: colors.primary,
  },
  tileBank: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  tileDisabled: {
    opacity: 0.6,
  },
  tileText: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
  bank: {
    padding: spacing.sm,
  },
  feedback: {
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.xs,
  },
  feedbackCorrect: {
    backgroundColor: '#14532d',
  },
  feedbackIncorrect: {
    backgroundColor: '#7f1d1d',
  },
  feedbackTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  feedbackSentence: {
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
  },
});
