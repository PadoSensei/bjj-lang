/**
 * MatchingPairsView — tap-to-select matching exercise (#75 / P2.5-1).
 *
 * Layout: two shuffled columns (left = English, right = Portuguese).
 * - Tap a left tile to select it; tap a right tile to attempt the match.
 * - Correct match: both tiles go green and lock.
 * - Incorrect match: both tiles flash red then deselect.
 * - All pairs matched → onComplete fires with isCorrect: true.
 * - Minimum touch target: 44 × 44 pt (enforced via minHeight/minWidth).
 * - No third-party libraries; no drag-and-drop.
 */
import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { colors, spacing, typography, radii } from '../../../theme/tokens';
import type { MatchingPairsExercise, MatchingPairsResult } from '../../../types/games';

/** Shuffle array (Fisher-Yates). Pure – does not mutate input. */
function shuffled<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

type TileState = 'idle' | 'selected' | 'matched' | 'mismatch';

interface Props {
  exercise: MatchingPairsExercise;
  onComplete: (result: MatchingPairsResult) => void;
}

export function MatchingPairsView({ exercise, onComplete }: Props) {
  // Stable shuffled order for each column, keyed by pair index.
  const leftOrder = useMemo(
    () => shuffled(exercise.pairs.map((_, i) => i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exercise.id]
  );
  const rightOrder = useMemo(
    () => shuffled(exercise.pairs.map((_, i) => i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exercise.id]
  );

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [tileStates, setTileStates] = useState<Record<string, TileState>>({});
  const [matchedCount, setMatchedCount] = useState(0);

  const tileKey = (side: 'L' | 'R', pairIndex: number) => `${side}-${pairIndex}`;

  const getState = (side: 'L' | 'R', pairIndex: number): TileState =>
    tileStates[tileKey(side, pairIndex)] ?? 'idle';

  const handleLeftPress = useCallback(
    (pairIndex: number) => {
      if (getState('L', pairIndex) === 'matched') return;
      setSelectedLeft((prev) => (prev === pairIndex ? null : pairIndex));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tileStates]
  );

  const handleRightPress = useCallback(
    (pairIndex: number) => {
      if (getState('R', pairIndex) === 'matched') return;
      if (selectedLeft === null) return;

      const isMatch = selectedLeft === pairIndex;

      if (isMatch) {
        const newCount = matchedCount + 1;
        setTileStates((prev) => ({
          ...prev,
          [tileKey('L', selectedLeft)]: 'matched',
          [tileKey('R', pairIndex)]: 'matched',
        }));
        setSelectedLeft(null);
        setMatchedCount(newCount);

        if (newCount === exercise.pairs.length) {
          onComplete({ exerciseId: exercise.id, type: 'matching-pairs', isCorrect: true });
        }
      } else {
        // Flash mismatch then reset
        setTileStates((prev) => ({
          ...prev,
          [tileKey('L', selectedLeft)]: 'mismatch',
          [tileKey('R', pairIndex)]: 'mismatch',
        }));
        const lIdx = selectedLeft;
        setTimeout(() => {
          setTileStates((prev) => ({
            ...prev,
            [tileKey('L', lIdx)]: 'idle',
            [tileKey('R', pairIndex)]: 'idle',
          }));
          setSelectedLeft(null);
        }, 600);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedLeft, matchedCount, exercise, onComplete, tileStates]
  );

  const tileStyle = (state: TileState, isSelected: boolean) => {
    const base = [styles.tile];
    if (state === 'matched') return [...base, styles.tileMatched];
    if (state === 'mismatch') return [...base, styles.tileMismatch];
    if (isSelected) return [...base, styles.tileSelected];
    return base;
  };

  const tileTextStyle = (state: TileState, isSelected: boolean) => {
    if (state === 'matched') return styles.tileTextMatched;
    if (state === 'mismatch') return styles.tileTextMismatch;
    if (isSelected) return styles.tileTextSelected;
    return styles.tileText;
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      testID="matching-pairs-view"
    >
      <Text style={styles.prompt} testID="matching-pairs-prompt">
        {exercise.prompt.pt}
      </Text>

      <View style={styles.columns} testID="matching-pairs-columns">
        {/* Left column */}
        <View style={styles.column} testID="matching-pairs-left-column">
          {leftOrder.map((pairIndex) => {
            const state = getState('L', pairIndex);
            const isSelected = selectedLeft === pairIndex;
            return (
              <Pressable
                key={tileKey('L', pairIndex)}
                testID={`matching-left-${pairIndex}`}
                onPress={() => handleLeftPress(pairIndex)}
                style={tileStyle(state, isSelected)}
                disabled={state === 'matched'}
                accessibilityRole="button"
                accessibilityLabel={exercise.pairs[pairIndex].left}
                accessibilityState={{ selected: isSelected, disabled: state === 'matched' }}
              >
                <Text style={tileTextStyle(state, isSelected)}>
                  {exercise.pairs[pairIndex].left}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Right column */}
        <View style={styles.column} testID="matching-pairs-right-column">
          {rightOrder.map((pairIndex) => {
            const state = getState('R', pairIndex);
            return (
              <Pressable
                key={tileKey('R', pairIndex)}
                testID={`matching-right-${pairIndex}`}
                onPress={() => handleRightPress(pairIndex)}
                style={tileStyle(state, false)}
                disabled={state === 'matched'}
                accessibilityRole="button"
                accessibilityLabel={exercise.pairs[pairIndex].right}
                accessibilityState={{ disabled: state === 'matched' }}
              >
                <Text style={tileTextStyle(state, false)}>
                  {exercise.pairs[pairIndex].right}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const TILE_MIN = 44;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  prompt: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  columns: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  column: {
    flex: 1,
    gap: spacing.sm,
  },
  tile: {
    minHeight: TILE_MIN,
    minWidth: TILE_MIN,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.surfaceBorder,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '22',
  },
  tileMatched: {
    borderColor: colors.success,
    backgroundColor: colors.success + '22',
  },
  tileMismatch: {
    borderColor: colors.error,
    backgroundColor: colors.error + '22',
  },
  tileText: {
    fontSize: typography.fontSize.sm,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  tileTextSelected: {
    fontSize: typography.fontSize.sm,
    color: colors.primary,
    fontWeight: typography.fontWeight.medium,
    textAlign: 'center',
  },
  tileTextMatched: {
    fontSize: typography.fontSize.sm,
    color: colors.success,
    fontWeight: typography.fontWeight.medium,
    textAlign: 'center',
  },
  tileTextMismatch: {
    fontSize: typography.fontSize.sm,
    color: colors.error,
    fontWeight: typography.fontWeight.medium,
    textAlign: 'center',
  },
});
