/**
 * P2-9: the learner screens are in Portuguese (ADR-009).
 * Scans the review, history, lesson and deck-choice screens and their components
 * for English interface labels that used to be hard-coded there.
 */

import { pt } from '../../src/i18n/pt';

// Node built-ins, typed just enough for these checks (the project has no @types/node).
declare const __dirname: string;
const fs = jest.requireActual('fs') as { readFileSync(file: string, encoding: 'utf8'): string };
const path = jest.requireActual('path') as { join(...parts: string[]): string };

const ROOT = path.join(__dirname, '..', '..');

const LEARNER_FILES = [
  'app/_layout.tsx',
  'app/review.tsx',
  'app/review/history.tsx',
  'app/lesson/[id].tsx',
  'app/select-direction.tsx',
  'src/features/lesson/useLesson.ts',
  'src/features/lesson/components/LessonCompletionView.tsx',
  'src/features/lesson/components/LessonHeader.tsx',
  'src/features/lesson/components/LessonNotFoundView.tsx',
  'src/features/lesson/components/MultipleChoiceView.tsx',
  'src/features/lesson/components/TranslationRecallView.tsx',
  'src/features/lesson/components/VocabularyView.tsx',
  'src/features/review/components/DeckToggle.tsx',
  'src/features/review/components/ReviewCard.tsx',
  'src/features/review/components/ReviewCompletionView.tsx',
  'src/features/review/components/ReviewEmptyView.tsx',
  'src/features/review/components/ReviewHistoryView.tsx',
  'src/features/review/components/ReviewLoadingView.tsx',
  'src/features/vocabulary/components/ContextualVocabularyView.tsx',
  'app/read/[storyId].tsx',
  'src/features/reader/useStoryReader.ts',
  'src/features/reader/components/TappableToken.tsx',
  'src/features/reader/components/StoryPage.tsx',
  'src/features/reader/components/GlossSheet.tsx',
];

/**
 * English labels these screens used before P2-9. None may come back.
 * Written as they appeared in text or quotes, so identifiers such as
 * `isRemembered` or `isLoading` do not match.
 */
const ENGLISH_LABELS = [
  'Show Answer',
  "'Remembered'",
  '"Remembered"',
  ': Remembered',
  'Needs Practice',
  'Did you remember',
  'Vocabulary Prompt',
  'Target Translation',
  'Pronunciation:',
  'Try to recall',
  'Session Complete',
  'All Caught Up',
  'Return to Course',
  'Return to Learning Path',
  'Back to Learning Path',
  'Vocabulary Review',
  'Review History',
  'Total Attempts',
  'Review Queue',
  'Loading your',
  'Loading history',
  'Next review',
  'No upcoming reviews',
  'Your next review',
  'No Review History',
  'Reference Missing',
  'Unknown term',
  'Storage Error',
  'Lesson Objective',
  'Key Vocabulary',
  'Start Exercises',
  'Multiple Choice',
  'Check Answer',
  'Correct answer',
  "'✓ Correct",
  '✕ Incorrect',
  'Translation Recall',
  'How well did you recall',
  'I Got It Right',
  'Lesson Completed',
  'Lesson Complete',
  'Great job',
  'Great work',
  'Retry Lesson',
  'Lesson Not Found',
  'Unknown Lesson',
  'could not be found',
  'Exercise ${',
  'Item ${',
  'Close lesson',
  "'BJJ Context:'",
  "'Example:'",
  'Choose Course Direction',
  'Select Course Direction',
  "'Lesson'",
  'Active Course',
  "'Select'",
  'Select your learning goal',
  'Learn Portuguese academy',
  'course direction',
  'tap to see',
  "'Next'",
  "'Previous'",
  'Show translation',
  "'Close'",
  'Story not found',
];

describe('learner screens are in Portuguese (P2-9)', () => {
  it.each(LEARNER_FILES)('%s has no English interface labels', (file) => {
    const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const found = ENGLISH_LABELS.filter((label) => source.includes(label));
    expect(found).toEqual([]);
  });

  it('builds counted and interpolated strings in Portuguese', () => {
    expect(pt.review.progress(1, 3)).toBe('Cartão 1 de 3');
    expect(pt.review.complete.body(1)).toContain('1 cartão.');
    expect(pt.review.complete.body(2)).toContain('2 cartões.');
    expect(pt.history.attempts(1)).toBe('1 tentativa');
    expect(pt.history.attempts(0)).toBe('0 tentativas');
    expect(pt.review.empty.inMinutes(1)).toBe('Próxima revisão em ~1 minuto.');
    expect(pt.review.empty.inHours(3)).toBe('Próxima revisão em ~3 horas.');
    expect(pt.lesson.progressExercise(2, 3)).toBe('Exercício 2 de 3');
    expect(pt.lesson.notFound.body('lesson-x')).toContain('"lesson-x"');
  });

  it('names every place a word can be met', () => {
    expect(Object.keys(pt.review.sources).sort()).toEqual(['adventure', 'game', 'lesson', 'reader']);
  });
});
