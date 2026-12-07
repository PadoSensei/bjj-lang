/**
 * Pure rules for reader progress (#42). No storage, no React.
 * Every function returns a new map and leaves its input unchanged.
 */
import type { ReaderProgressMap } from '../../types/reader';

/** Remember the page the learner is on. A finished story stays finished. */
export function notePageRead(
  map: ReaderProgressMap,
  storyId: string,
  pageIndex: number,
  now: number
): ReaderProgressMap {
  const previous = map[storyId];
  return {
    ...map,
    [storyId]: {
      ...previous,
      lastPageIndex: pageIndex,
      completed: previous?.completed ?? false,
      updatedAt: now,
    },
  };
}

/** Mark the story finished, keeping the time it was first finished. */
export function markStoryRead(
  map: ReaderProgressMap,
  storyId: string,
  lastPageIndex: number,
  now: number
): ReaderProgressMap {
  const previous = map[storyId];
  return {
    ...map,
    [storyId]: {
      lastPageIndex,
      completed: true,
      completedAt: previous?.completedAt ?? now,
      updatedAt: now,
    },
  };
}

/** The page to reopen a story on: the saved page, kept inside the story's current length. */
export function resumePageIndex(map: ReaderProgressMap, storyId: string, pageCount: number): number {
  if (pageCount <= 0) return 0;
  const saved = map[storyId]?.lastPageIndex ?? 0;
  return Math.min(Math.max(saved, 0), pageCount - 1);
}
