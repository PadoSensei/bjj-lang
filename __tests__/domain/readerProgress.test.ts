import { markStoryRead, notePageRead, resumePageIndex } from '../../src/domain/reader/progress';
import type { ReaderProgressMap } from '../../src/types/reader';

describe('reader progress rules (#42)', () => {
  it('remembers the page the learner is on', () => {
    const map = notePageRead({}, 'story-a', 2, 100);
    expect(map['story-a']).toEqual({ lastPageIndex: 2, completed: false, updatedAt: 100 });
  });

  it('does not change the input map', () => {
    const before: ReaderProgressMap = {};
    notePageRead(before, 'story-a', 1, 100);
    expect(before).toEqual({});
  });

  it('keeps other stories untouched', () => {
    const start: ReaderProgressMap = { 'story-b': { lastPageIndex: 4, completed: true, completedAt: 5, updatedAt: 5 } };
    const map = notePageRead(start, 'story-a', 0, 100);
    expect(map['story-b']).toBe(start['story-b']);
  });

  it('marks a story complete once, keeping the first completion time', () => {
    const first = markStoryRead({}, 'story-a', 4, 100);
    expect(first['story-a']).toEqual({ lastPageIndex: 4, completed: true, completedAt: 100, updatedAt: 100 });
    const again = markStoryRead(first, 'story-a', 4, 200);
    expect(again['story-a'].completedAt).toBe(100);
    expect(again['story-a'].updatedAt).toBe(200);
  });

  it('a finished story stays finished when re-read', () => {
    const done = markStoryRead({}, 'story-a', 4, 100);
    const reread = notePageRead(done, 'story-a', 0, 200);
    expect(reread['story-a']).toMatchObject({ lastPageIndex: 0, completed: true, completedAt: 100 });
  });

  it('resumes on the saved page, within the story', () => {
    const map: ReaderProgressMap = { 'story-a': { lastPageIndex: 3, completed: false, updatedAt: 1 } };
    expect(resumePageIndex(map, 'story-a', 5)).toBe(3);
    expect(resumePageIndex(map, 'story-a', 2)).toBe(1); // story got shorter
    expect(resumePageIndex(map, 'story-new', 5)).toBe(0);
    expect(resumePageIndex(map, 'story-a', 0)).toBe(0);
  });
});
