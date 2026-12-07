import { useCallback, useEffect, useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { getStory } from '../../content/registry';
import { resumePageIndex } from '../../domain/reader/progress';
import type { Story } from '../../domain/content/types';

export interface StoryReaderState {
  story: Story | undefined;
  /** False until stored progress has loaded and the starting page is known. */
  isReady: boolean;
  pageIndex: number;
  pageCount: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  isFinished: boolean;
  showTranslation: boolean;
  /** The item whose meaning is open, or null. */
  glossItemId: string | null;
  next: () => void;
  previous: () => void;
  finish: () => void;
  readAgain: () => void;
  toggleTranslation: () => void;
  openGloss: (itemId: string) => void;
  closeGloss: () => void;
}

/**
 * Reader mode (#42): paging, the tap-to-understand sheet, and progress.
 * A tap reports the word with `recordEncounter(itemId, 'reader', storyId)`, which
 * puts a reviewable word into both flashcard decks. Progress is saved through the
 * course context, so it waits for stored progress and runs on the write queue.
 */
export function useStoryReader(storyId: string | undefined): StoryReaderState {
  const { isLoadingProgress, readerProgress, saveReaderPage, markStoryComplete, recordEncounter } = useCourse();
  const story = storyId ? getStory(storyId) : undefined;
  const pageCount = story?.pages.length ?? 0;

  // Null until we know where to start: page 1 must not flash before a saved page loads.
  const [pageIndex, setPageIndex] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [glossItemId, setGlossItemId] = useState<string | null>(null);

  useEffect(() => {
    if (story && !isLoadingProgress && pageIndex === null) {
      setPageIndex(resumePageIndex(readerProgress, story.id, pageCount));
    }
  }, [story, isLoadingProgress, pageIndex, readerProgress, pageCount]);

  const current = pageIndex ?? 0;

  const goTo = useCallback(
    (index: number) => {
      if (!story) return;
      setPageIndex(index);
      setShowTranslation(false);
      saveReaderPage(story.id, index).catch((error) => console.warn('Failed to save reader page:', error));
    },
    [story, saveReaderPage]
  );

  const next = useCallback(() => {
    if (current < pageCount - 1) goTo(current + 1);
  }, [current, pageCount, goTo]);

  const previous = useCallback(() => {
    if (current > 0) goTo(current - 1);
  }, [current, goTo]);

  const finish = useCallback(() => {
    if (!story) return;
    setIsFinished(true);
    markStoryComplete(story.id, current).catch((error) => console.warn('Failed to save finished story:', error));
  }, [story, current, markStoryComplete]);

  const readAgain = useCallback(() => {
    setIsFinished(false);
    goTo(0);
  }, [goTo]);

  const openGloss = useCallback(
    (itemId: string) => {
      setGlossItemId(itemId);
      recordEncounter(itemId, 'reader', story?.id).catch((error) =>
        console.warn('Failed to record encounter:', error)
      );
    },
    [recordEncounter, story]
  );

  return {
    story,
    isReady: !!story && pageIndex !== null,
    pageIndex: current,
    pageCount,
    isFirstPage: current === 0,
    isLastPage: current === pageCount - 1,
    isFinished,
    showTranslation,
    glossItemId,
    next,
    previous,
    finish,
    readAgain,
    toggleTranslation: () => setShowTranslation((shown) => !shown),
    openGloss,
    closeGloss: () => setGlossItemId(null),
  };
}
