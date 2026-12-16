/**
 * Sentence-builder exercise view (#43).
 *
 * Layout:
 *   Prompt → placed-tile tray → tile bank → Verificar / Próxima button
 *
 * Portuguese UI strings are inline here (no pt.ts section for games yet).
 * Dojo style (UI-8): thin lines, ink for the active choice, marks as well as colour for feedback.
 */
import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Button, Card } from '../../../components/dojo';
import { cn } from '../../../components/dojo/cn';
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

/** Tiles keep a 44dp touch target. */
const TILE_STYLE = { minWidth: 44, minHeight: 44 } as const;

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
      contentContainerClassName="grow gap-4 py-2"
      showsVerticalScrollIndicator={false}
      testID="sentence-builder-view"
    >
      {/* Progress */}
      {progressText ? (
        <Text className="text-center font-body text-body-sm text-ink-muted" testID="sb-progress">
          {progressText}
        </Text>
      ) : null}

      {/* Prompt */}
      <Card className="gap-2" testID="sb-prompt-card">
        <Text className="font-body-semibold text-body-sm uppercase tracking-widest text-ink-muted">Ordem das palavras</Text>
        <Text className="font-body text-body-lg text-ink" testID="sb-prompt-text">
          {exercise.prompt.pt}
        </Text>
      </Card>

      {/* Placed-tile tray */}
      <View
        className="min-h-[72px] items-start justify-center rounded-md border border-dashed border-ink-muted p-2"
        testID="sb-tray"
      >
        {placedTiles.length === 0 ? (
          <Text className="self-center font-body text-body-sm text-ink-muted">Toque nas palavras para montá-las aqui</Text>
        ) : (
          <View className="flex-row flex-wrap gap-2">
            {placedTiles.map((tile, idx) => (
              <Pressable
                key={`placed-${idx}`}
                testID={`sb-placed-tile-${idx}`}
                className={cn('items-center justify-center rounded-sm bg-ink px-3 py-2', isSubmitted && 'opacity-60')}
                style={TILE_STYLE}
                onPress={() => !isSubmitted && onRemoveTile(idx)}
                accessibilityLabel={`${tile}, toque para remover`}
                accessibilityRole="button"
              >
                <Text className="font-body-semibold text-body text-paper">{tile}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Feedback: a mark and a word as well as colour */}
      {isSubmitted && (
        <View
          className={cn('gap-1 rounded-md border bg-panel p-4', isCorrect ? 'border-success' : 'border-vermilion')}
          testID="sb-feedback"
        >
          <View className="flex-row items-center gap-2">
            <Text className={cn('font-body-semibold text-body', isCorrect ? 'text-success' : 'text-vermilion')}>
              {isCorrect ? '✓' : '✕'}
            </Text>
            <Text
              className={cn('font-body-semibold text-body', isCorrect ? 'text-success' : 'text-vermilion')}
              testID="sb-feedback-title"
            >
              {isCorrect ? 'Correto!' : 'Quase!'}
            </Text>
          </View>
          {!isCorrect && (
            <Text className="font-heading text-h3 text-ink" testID="sb-correct-sentence">
              {correctSentence}
            </Text>
          )}
        </View>
      )}

      {/* Tile bank */}
      <View className="p-2" testID="sb-bank">
        <View className="flex-row flex-wrap gap-2">
          {bankTiles.map((tile, idx) => (
            <Pressable
              key={`bank-${idx}-${tile}`}
              testID={`sb-bank-tile-${idx}`}
              className={cn(
                'items-center justify-center rounded-sm border border-line bg-panel px-3 py-2 active:bg-line',
                isSubmitted && 'opacity-60'
              )}
              style={TILE_STYLE}
              onPress={() => !isSubmitted && onPlaceTile(tile)}
              accessibilityLabel={`${tile}, toque para selecionar`}
              accessibilityRole="button"
              disabled={isSubmitted}
            >
              <Text className="font-body text-body text-ink">{tile}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Action button */}
      {!isSubmitted ? (
        <Button title="Verificar" onPress={onSubmit} disabled={!canSubmit} testID="sb-submit-btn" />
      ) : (
        <Button title="Próxima" onPress={onNext} testID="sb-next-btn" />
      )}
    </ScrollView>
  );
};
