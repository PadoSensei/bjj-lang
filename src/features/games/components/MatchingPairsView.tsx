/**
 * MatchingPairsView — tap-to-select matching exercise (#75 / P2.5-1).
 *
 * Layout: two shuffled columns (left = English, right = Portuguese).
 * - Tap a left tile to select it; tap a right tile to attempt the match.
 * - Correct match: both tiles get a green outline and a check mark, and lock.
 * - Incorrect match: both tiles flash red with a cross, then deselect.
 * - Dojo style (UI-8): the selected tile is filled with ink; marks as well as colour show state.
 * - All pairs matched → onComplete fires with isCorrect: true.
 * - Minimum touch target: 44 × 44 pt (enforced via minHeight/minWidth).
 * - No third-party libraries; no drag-and-drop.
 */
import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { cn } from '../../../components/dojo/cn';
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
    [exercise.id]
  );
  const rightOrder = useMemo(
    () => shuffled(exercise.pairs.map((_, i) => i)),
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
    [selectedLeft, matchedCount, exercise, onComplete, tileStates]
  );

  const tileClass = (state: TileState, isSelected: boolean) =>
    cn(
      'flex-row items-center justify-center gap-1 rounded-sm border px-2 py-2',
      state === 'matched' && 'border-success bg-panel',
      state === 'mismatch' && 'border-vermilion bg-panel',
      state === 'idle' && isSelected && 'border-ink bg-ink',
      state === 'idle' && !isSelected && 'border-line bg-panel active:bg-line'
    );

  const tileTextClass = (state: TileState, isSelected: boolean) =>
    cn(
      'text-center text-body',
      state === 'matched' && 'font-body-semibold text-success',
      state === 'mismatch' && 'font-body-semibold text-vermilion',
      state === 'idle' && isSelected && 'font-body-semibold text-paper',
      state === 'idle' && !isSelected && 'font-body text-ink'
    );

  const tileMark = (state: TileState) => (state === 'matched' ? '✓' : state === 'mismatch' ? '✕' : null);

  return (
    <ScrollView contentContainerClassName="grow gap-6 py-2" testID="matching-pairs-view">
      <Text className="text-center font-body-semibold text-body-lg text-ink" testID="matching-pairs-prompt">
        {exercise.prompt.pt}
      </Text>

      <View className="flex-row gap-2" testID="matching-pairs-columns">
        {/* Left column */}
        <View className="flex-1 gap-2" testID="matching-pairs-left-column">
          {leftOrder.map((pairIndex) => {
            const state = getState('L', pairIndex);
            const isSelected = selectedLeft === pairIndex;
            return (
              <Pressable
                key={tileKey('L', pairIndex)}
                testID={`matching-left-${pairIndex}`}
                onPress={() => handleLeftPress(pairIndex)}
                className={tileClass(state, isSelected)}
                style={TILE_STYLE}
                disabled={state === 'matched'}
                accessibilityRole="button"
                accessibilityLabel={exercise.pairs[pairIndex].left}
                accessibilityState={{ selected: isSelected, disabled: state === 'matched' }}
              >
                {tileMark(state) ? <Text className={tileTextClass(state, isSelected)}>{tileMark(state)}</Text> : null}
                <Text className={tileTextClass(state, isSelected)}>
                  {exercise.pairs[pairIndex].left}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Right column */}
        <View className="flex-1 gap-2" testID="matching-pairs-right-column">
          {rightOrder.map((pairIndex) => {
            const state = getState('R', pairIndex);
            return (
              <Pressable
                key={tileKey('R', pairIndex)}
                testID={`matching-right-${pairIndex}`}
                onPress={() => handleRightPress(pairIndex)}
                className={tileClass(state, false)}
                style={TILE_STYLE}
                disabled={state === 'matched'}
                accessibilityRole="button"
                accessibilityLabel={exercise.pairs[pairIndex].right}
                accessibilityState={{ disabled: state === 'matched' }}
              >
                {tileMark(state) ? <Text className={tileTextClass(state, false)}>{tileMark(state)}</Text> : null}
                <Text className={tileTextClass(state, false)}>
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

/** Tiles keep a 44dp touch target. */
const TILE_STYLE = { minHeight: 44, minWidth: 44 } as const;
