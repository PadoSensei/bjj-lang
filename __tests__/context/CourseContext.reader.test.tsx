import React from 'react';
import { render, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { flushAsync } from '../../test-utils/flushAsync';
import { CourseProvider, CourseContextType, useCourse } from '../../src/context/CourseContext';
import { readerProgressStorage, READER_PROGRESS_STORAGE_KEY } from '../../src/services/storage/readerProgressStorage';

let ctx: CourseContextType;
const Probe = () => {
  ctx = useCourse();
  return null;
};

describe('CourseContext reader progress (#42)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('loads saved reader progress on launch', async () => {
    const stored = { 'story-b': { lastPageIndex: 2, completed: true, completedAt: 5, updatedAt: 5 } };
    await AsyncStorage.setItem(READER_PROGRESS_STORAGE_KEY, JSON.stringify(stored));
    render(<CourseProvider><Probe /></CourseProvider>);
    await flushAsync();
    expect(ctx.readerProgress).toEqual(stored);
  });

  it('a page saved before stored progress loads waits, and keeps other stories', async () => {
    const stored = { 'story-b': { lastPageIndex: 2, completed: true, completedAt: 5, updatedAt: 5 } };
    await AsyncStorage.setItem(READER_PROGRESS_STORAGE_KEY, JSON.stringify(stored));
    render(<CourseProvider><Probe /></CourseProvider>);

    let saved: Promise<boolean> | undefined;
    act(() => {
      saved = ctx.saveReaderPage('story-a', 1);
    });
    await flushAsync();
    await expect(saved).resolves.toBe(true);

    const onDisk = await readerProgressStorage.loadReaderProgress();
    expect(onDisk['story-b']).toEqual(stored['story-b']);
    expect(onDisk['story-a']).toMatchObject({ lastPageIndex: 1, completed: false });
  });

  it('page saves and completion run in order and keep each other', async () => {
    render(<CourseProvider><Probe /></CourseProvider>);
    await flushAsync();
    await act(async () => {
      await Promise.all([
        ctx.saveReaderPage('story-a', 3),
        ctx.markStoryComplete('story-a', 4),
        ctx.saveReaderPage('story-c', 1),
      ]);
    });
    const onDisk = await readerProgressStorage.loadReaderProgress();
    expect(onDisk['story-a']).toMatchObject({ lastPageIndex: 4, completed: true });
    expect(onDisk['story-c']).toMatchObject({ lastPageIndex: 1 });
  });
});
