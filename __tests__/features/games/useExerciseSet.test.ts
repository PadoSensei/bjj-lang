/**
 * Tests for useExerciseSet (#43).
 * Uses a minimal CourseProvider so recordEncounter is available.
 */
import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { flushAsync } from '../../../test-utils/flushAsync';
import { useExerciseSet } from '../../../src/features/games/useExerciseSet';
import { CourseProvider } from '../../../src/context/CourseContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ExerciseSet } from '../../../src/types/games';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), canGoBack: () => true }),
}));

const SET: ExerciseSet = {
  id: 'test-set',
  title: { pt: 'Teste', en: 'Test' },
  exercises: [
    {
      id: 'ex-1',
      type: 'sentence-builder',
      prompt: { pt: 'Ordem?', en: 'Order?' },
      answerTiles: ['OSS', 'Professor'],
      itemIds: ['vocab-1-1-1'],
    },
    {
      id: 'ex-2',
      type: 'sentence-builder',
      prompt: { pt: 'Parar?', en: 'Stop?' },
      answerTiles: ['Parou!'],
      itemIds: ['vocab-1-2-1'],
    },
  ],
};

function wrapper({ children }: { children: React.ReactNode }) {
  return React.createElement(
    CourseProvider,
    {
      children,
      initialDirection: 'pt-BR->en' as const,
      initialCompletedLessons: { 'pt-BR->en': [], 'en->pt-BR': [] },
      initialReviewRecords: { 'pt-BR->en': [], 'en->pt-BR': [] },
    }
  );
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe('useExerciseSet', () => {
  it('starts at the first exercise in exercise step', () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    expect(result.current.step).toBe('exercise');
    expect(result.current.currentIndex).toBe(0);
    expect(result.current.currentExercise?.id).toBe('ex-1');
    expect(result.current.totalExercises).toBe(2);
  });

  it('provides shuffled bank tiles for the current exercise', () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    // Both tiles should be present, possibly shuffled
    expect(result.current.bankTiles).toHaveLength(2);
    expect(result.current.bankTiles).toEqual(expect.arrayContaining(['OSS', 'Professor']));
    expect(result.current.placedTiles).toHaveLength(0);
  });

  it('placeTile moves a tile from bank to placed', () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    act(() => { result.current.placeTile('OSS'); });
    expect(result.current.placedTiles).toContain('OSS');
    expect(result.current.bankTiles).not.toContain('OSS');
  });

  it('removeTile moves a tile back from placed to bank', () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    act(() => { result.current.placeTile('OSS'); });
    act(() => { result.current.removeTile(0); });
    expect(result.current.placedTiles).toHaveLength(0);
    expect(result.current.bankTiles).toContain('OSS');
  });

  it('submit marks correct when tiles are in the right order', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    act(() => { result.current.placeTile('OSS'); });
    act(() => { result.current.placeTile('Professor'); });
    await act(async () => {
      result.current.submit();
      await flushAsync();
    });
    expect(result.current.isSubmitted).toBe(true);
    expect(result.current.isCorrect).toBe(true);
  });

  it('submit marks incorrect when tiles are in the wrong order', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    act(() => { result.current.placeTile('Professor'); });
    act(() => { result.current.placeTile('OSS'); });
    await act(async () => {
      result.current.submit();
      await flushAsync();
    });
    expect(result.current.isSubmitted).toBe(true);
    expect(result.current.isCorrect).toBe(false);
    expect(result.current.correctSentence).toBe('OSS Professor');
  });

  it('next advances to the second exercise and resets tile state', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    act(() => { result.current.placeTile('OSS'); });
    act(() => { result.current.placeTile('Professor'); });
    await act(async () => {
      result.current.submit();
      await flushAsync();
    });
    act(() => { result.current.next(); });
    expect(result.current.currentIndex).toBe(1);
    expect(result.current.currentExercise?.id).toBe('ex-2');
    expect(result.current.placedTiles).toHaveLength(0);
    expect(result.current.bankTiles).toHaveLength(1);
    expect(result.current.isSubmitted).toBe(false);
  });

  it('next on the last exercise transitions to completion', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });

    // ex-1
    act(() => { result.current.placeTile('OSS'); });
    act(() => { result.current.placeTile('Professor'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });

    // ex-2
    act(() => { result.current.placeTile('Parou!'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });

    expect(result.current.step).toBe('completion');
  });

  it('score is 100 when all answers are correct', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });

    act(() => { result.current.placeTile('OSS'); });
    act(() => { result.current.placeTile('Professor'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });

    act(() => { result.current.placeTile('Parou!'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });

    expect(result.current.score).toBe(100);
  });

  it('score is 50 when half the answers are correct', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });

    // Wrong answer for ex-1
    act(() => { result.current.placeTile('Professor'); });
    act(() => { result.current.placeTile('OSS'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });

    // Correct for ex-2
    act(() => { result.current.placeTile('Parou!'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });

    expect(result.current.score).toBe(50);
  });

  it('retry resets all state back to the first exercise', async () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });

    act(() => { result.current.placeTile('OSS'); });
    act(() => { result.current.placeTile('Professor'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });
    act(() => { result.current.placeTile('Parou!'); });
    await act(async () => { result.current.submit(); await flushAsync(); });
    act(() => { result.current.next(); });
    expect(result.current.step).toBe('completion');

    act(() => { result.current.retry(); });
    expect(result.current.step).toBe('exercise');
    expect(result.current.currentIndex).toBe(0);
    expect(result.current.results).toHaveLength(0);
  });

  it('returns null for a null exercise set', () => {
    const { result } = renderHook(() => useExerciseSet(null), { wrapper });
    expect(result.current.exerciseSet).toBeNull();
    expect(result.current.currentExercise).toBeNull();
    expect(result.current.totalExercises).toBe(0);
  });

  it('progressText shows the current position', () => {
    const { result } = renderHook(() => useExerciseSet(SET), { wrapper });
    expect(result.current.progressText).toBe('Frase 1 de 2');
  });
});
