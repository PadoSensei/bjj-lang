import React from 'react';
import { renderHook, act as hookAct } from '@testing-library/react-native';
import { render, act } from '@testing-library/react-native';
import { Text, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOCK_COURSES } from '../../src/data/mockCourseData';
import { EXERCISE_SETS } from '../../src/data/exerciseSets';
import { validateRegistry, getContentSet, contentIndex } from '../../src/content/registry';
import { validateAll } from '../../src/domain/content/validate';
import type { Story } from '../../src/domain/content/types';
import { MOCK_LESSONS } from '../../src/data/mockLessons';
import { useLesson, getFormattedExerciseData } from '../../src/features/lesson/useLesson';
import { CourseProvider, useCourse } from '../../src/context/CourseContext';
import { CourseDirection } from '../../src/components/ui/CourseDirectionSelector';
import { MultipleChoiceExercise, TranslationRecallExercise } from '../../src/types/lesson';
import {
  getAllPublishedLessonSummaries,
  getCanonicalLessonKeys,
  resolveLessonData,
  getAllVocabularyItems,
  getAllExercises,
  validateMultipleChoiceExercise,
  validateTranslationRecallExercise,
} from './curriculumTestHelpers';

describe('Curriculum-Wide Integrity Suite (M2.4)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  // =========================================================================
  // 1. Curriculum Parity & Bidirectional Resolution
  // =========================================================================
  describe('1. Curriculum Parity & Bidirectional Resolution', () => {
    it('resolves every course metadata lesson to an implemented lesson in MOCK_LESSONS', () => {
      const published = getAllPublishedLessonSummaries();
      expect(published.length).toBeGreaterThan(0);

      published.forEach(({ direction, unitId, lessonSummary }) => {
        const lesson = MOCK_LESSONS[lessonSummary.id];
        expect(lesson).toBeDefined();
        if (!lesson) {
          throw new Error(
            `[Parity Error] Metadata lesson "${lessonSummary.id}" in unit "${unitId}" (${direction}) does not exist in MOCK_LESSONS.`
          );
        }
        expect(lesson.id).toBeTruthy();
        expect(lesson.unitId).toBeTruthy();
      });
    });

    it('ensures every implemented published lesson in MOCK_LESSONS is represented in course metadata', () => {
      const published = getAllPublishedLessonSummaries();
      const metadataLessonIdSet = new Set(published.map((p) => p.lessonSummary.id));

      Object.keys(MOCK_LESSONS).forEach((lessonId) => {
        expect(metadataLessonIdSet.has(lessonId)).toBe(true);
        if (!metadataLessonIdSet.has(lessonId)) {
          throw new Error(
            `[Orphan Error] Implemented lesson "${lessonId}" in MOCK_LESSONS is missing from course metadata.`
          );
        }
      });
    });

    it('resolves both language directions correctly with full bidirectional equivalence', () => {
      const canonicalKeys = getCanonicalLessonKeys();
      expect(canonicalKeys.length).toBe(7);

      canonicalKeys.forEach((key) => {
        const ptToEnLesson = resolveLessonData(key);
        const enToPtKey = `${key}-pt`;
        const enToPtLesson = resolveLessonData(enToPtKey);

        expect(ptToEnLesson).toBeDefined();
        expect(enToPtLesson).toBeDefined();

        // Title and objective should provide both pt and en text
        expect(ptToEnLesson.title.pt.trim().length).toBeGreaterThan(0);
        expect(ptToEnLesson.title.en.trim().length).toBeGreaterThan(0);
        expect(ptToEnLesson.objective.pt.trim().length).toBeGreaterThan(0);
        expect(ptToEnLesson.objective.en.trim().length).toBeGreaterThan(0);

        // Aliased lesson should match canonical lesson data
        expect(enToPtLesson.id).toBe(ptToEnLesson.id);
        expect(enToPtLesson.vocabulary).toHaveLength(ptToEnLesson.vocabulary.length);
        expect(enToPtLesson.exercises).toHaveLength(ptToEnLesson.exercises.length);
      });
    });
  });

  // =========================================================================
  // 2. Metadata Consistency & Concept Counts
  // =========================================================================
  describe('2. Metadata Consistency & Concept Counts', () => {
    it('verifies conceptCount strictly matches the actual vocabulary count across all lessons', () => {
      const published = getAllPublishedLessonSummaries();

      published.forEach(({ direction, unitId, lessonSummary }) => {
        const lesson = resolveLessonData(lessonSummary.id);
        const actualVocabCount = lesson.vocabulary.length;

        expect(lessonSummary.conceptCount).toBe(actualVocabCount);
        if (lessonSummary.conceptCount !== actualVocabCount) {
          throw new Error(
            `[Count Mismatch] Lesson "${lessonSummary.id}" in unit "${unitId}" (${direction}) has conceptCount=${lessonSummary.conceptCount}, but implemented vocabulary has ${actualVocabCount} items.`
          );
        }
      });
    });

    it('verifies non-empty titles, descriptions, and positive estimatedMinutes in metadata', () => {
      const published = getAllPublishedLessonSummaries();

      published.forEach(({ lessonSummary }) => {
        expect(lessonSummary.title.trim().length).toBeGreaterThan(0);
        expect(lessonSummary.description.trim().length).toBeGreaterThan(0);
        expect(lessonSummary.estimatedMinutes).toBeGreaterThan(0);
        expect(typeof lessonSummary.completed).toBe('boolean');
      });
    });
  });

  // =========================================================================
  // 3. Vocabulary and Exercise ID Uniqueness
  // =========================================================================
  describe('3. Vocabulary and Exercise ID Uniqueness', () => {
    it('ensures all vocabulary IDs are globally unique across all lessons', () => {
      const allVocab = getAllVocabularyItems();
      const seenIds = new Map<string, string>();

      allVocab.forEach(({ lessonId, item }) => {
        expect(item.id).toMatch(/^vocab-\d+-\d+-\d+$/);
        if (seenIds.has(item.id)) {
          throw new Error(
            `[Duplicate Vocab ID] "${item.id}" in lesson "${lessonId}" conflicts with previous definition in lesson "${seenIds.get(item.id)}".`
          );
        }
        seenIds.set(item.id, lessonId);
      });

      expect(seenIds.size).toBe(allVocab.length);
    });

    it('ensures all exercise IDs are globally unique across all lessons', () => {
      const allEx = getAllExercises();
      const seenIds = new Map<string, string>();

      allEx.forEach(({ lessonId, exercise }) => {
        expect(exercise.id).toMatch(/^ex-\d+-\d+-(mc|recall)\d+$/);
        if (seenIds.has(exercise.id)) {
          throw new Error(
            `[Duplicate Exercise ID] "${exercise.id}" in lesson "${lessonId}" conflicts with previous definition in lesson "${seenIds.get(exercise.id)}".`
          );
        }
        seenIds.set(exercise.id, lessonId);
      });

      expect(seenIds.size).toBe(allEx.length);
    });
  });

  // =========================================================================
  // 4. Exercise Schema & Content Integrity
  // =========================================================================
  describe('4. Exercise Schema & Content Integrity', () => {
    it('validates multiple-choice exercise answer indices and options', () => {
      const allEx = getAllExercises();
      const mcExercises = allEx.filter(({ exercise }) => exercise.type === 'multiple-choice');
      expect(mcExercises.length).toBeGreaterThan(0);

      mcExercises.forEach(({ lessonId, exercise }) => {
        validateMultipleChoiceExercise(lessonId, exercise as MultipleChoiceExercise);
      });
    });

    it('validates translation-recall exercise schemas and target answers', () => {
      const allEx = getAllExercises();
      const recallExercises = allEx.filter(({ exercise }) => exercise.type === 'translation-recall');
      expect(recallExercises.length).toBeGreaterThan(0);

      recallExercises.forEach(({ lessonId, exercise }) => {
        validateTranslationRecallExercise(lessonId, exercise as TranslationRecallExercise);
      });
    });

    it('ensures exercise explanations and feedback are non-empty in both languages', () => {
      const allEx = getAllExercises();

      allEx.forEach(({ lessonId, exercise }) => {
        expect(exercise.explanation).toBeDefined();
        expect(exercise.explanation?.pt.trim().length).toBeGreaterThan(0);
        expect(exercise.explanation?.en.trim().length).toBeGreaterThan(0);
        if (!exercise.explanation?.pt.trim() || !exercise.explanation?.en.trim()) {
          throw new Error(
            `[Empty Explanation] Exercise "${exercise.id}" in lesson "${lessonId}" has empty explanation text.`
          );
        }
      });
    });
  });

  // =========================================================================
  // 5. Bilingual Exercise Formatting
  // =========================================================================
  describe('5. Bilingual Exercise Formatting', () => {
    it('formats exercises correctly for both pt-BR->en and en->pt-BR without runtime errors', () => {
      const canonicalKeys = getCanonicalLessonKeys();
      const directions: CourseDirection[] = ['pt-BR->en', 'en->pt-BR'];

      canonicalKeys.forEach((key) => {
        const lesson = resolveLessonData(key);

        directions.forEach((direction) => {
          lesson.exercises.forEach((ex) => {
            const formatted = getFormattedExerciseData(ex, direction, lesson.vocabulary);

            expect(formatted.promptText.trim().length).toBeGreaterThan(0);
            expect(formatted.explanationText).toBeDefined();
            expect(formatted.explanationText?.trim().length).toBeGreaterThan(0);

            if (ex.type === 'multiple-choice') {
              expect(formatted.optionsText).toBeDefined();
              expect(formatted.optionsText!.length).toBeGreaterThanOrEqual(2);
              formatted.optionsText!.forEach((optText, optIdx) => {
                expect(optText.trim().length).toBeGreaterThan(0);
                if (!optText.trim()) {
                  throw new Error(
                    `[Formatting Error] Lesson "${key}", exercise "${ex.id}", option ${optIdx} yielded empty text in ${direction}.`
                  );
                }
              });
            } else if (ex.type === 'translation-recall') {
              expect(formatted.targetAnswerText?.trim().length).toBeGreaterThan(0);
            }
          });
        });
      });
    });
  });

  // =========================================================================
  // 6. Lesson Playability via useLesson
  // =========================================================================
  describe('6. Lesson Playability via useLesson', () => {
    const published = getAllPublishedLessonSummaries();

    published.forEach(({ direction, lessonSummary }) => {
      it(`plays lesson "${lessonSummary.id}" in direction "${direction}" to 100% completion`, () => {
        let completedLessonId: string | null = null;
        const { result } = renderHook(() =>
          useLesson(lessonSummary.id, direction, {
            onComplete: (id) => {
              completedLessonId = id;
            },
          })
        );

        expect(result.current.step).toBe('vocabulary');
        expect(result.current.lesson).toBeDefined();

        hookAct(() => {
          result.current.startExercises();
        });
        expect(result.current.step).toBe('exercise');

        const totalExercises = result.current.lesson?.exercises.length || 0;
        expect(totalExercises).toBeGreaterThan(0);

        for (let i = 0; i < totalExercises; i++) {
          const currentEx = result.current.currentExercise;
          expect(currentEx).toBeDefined();

          if (currentEx?.type === 'multiple-choice') {
            hookAct(() => {
              result.current.selectOption(currentEx.correctIndex);
            });
            hookAct(() => {
              result.current.submitMultipleChoice();
            });
          } else {
            hookAct(() => {
              result.current.revealRecallAnswer();
            });
            hookAct(() => {
              result.current.submitRecallRating('correct');
            });
          }

          hookAct(() => {
            result.current.nextStep();
          });
        }

        expect(result.current.step).toBe('completion');
        expect(completedLessonId).toBeTruthy();
        expect(result.current.score.percentage).toBe(100);
        expect(result.current.score.totalCorrect).toBe(totalExercises);
        expect(result.current.score.totalExercises).toBe(totalExercises);
      });
    });
  });

  // =========================================================================
  // 7. Review Queue Direction Isolation
  // =========================================================================
  describe('7. Review Queue Direction Isolation', () => {
    const ReviewIsolationTestHarness = ({
      onMount,
    }: {
      onMount: (actions: {
        setDirection: (dir: CourseDirection) => void;
        markComplete: (id: string) => Promise<boolean>;
      }) => void;
    }) => {
      const { direction, setDirection, markLessonComplete, dueReviewCount, activeReviewRecords } =
        useCourse();

      React.useEffect(() => {
        onMount({
          setDirection,
          markComplete: markLessonComplete,
        });
      }, [markLessonComplete, onMount, setDirection]);

      return (
        <>
          <Text testID="current-direction">{direction}</Text>
          <Text testID="due-count">{dueReviewCount}</Text>
          <Text testID="records-count">{activeReviewRecords.length}</Text>
          <Button testID="switch-en-btn" title="EN" onPress={() => setDirection('pt-BR->en')} />
          <Button testID="switch-pt-btn" title="PT" onPress={() => setDirection('en->pt-BR')} />
        </>
      );
    };

    const isolationCases: { source: CourseDirection; other: CourseDirection }[] = [
      { source: 'pt-BR->en', other: 'en->pt-BR' },
      { source: 'en->pt-BR', other: 'pt-BR->en' },
    ];

    it.each(isolationCases)(
      'completing every published lesson in $source fills both decks, with no duplicate cards in $other',
      async ({ source, other }) => {
        let harnessActions!: {
          setDirection: (dir: CourseDirection) => void;
          markComplete: (id: string) => Promise<boolean>;
        };

        const { getByTestId } = render(
          <CourseProvider
            initialDirection={source}
            initialCompletedLessons={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
            initialReviewRecords={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
            initialHistoryRecords={{ 'pt-BR->en': [], 'en->pt-BR': [] }}
          >
            <ReviewIsolationTestHarness onMount={(actions) => { harnessActions = actions; }} />
          </CourseProvider>
        );

        // Use the lesson IDs the source course actually publishes
        // (canonical IDs for pt-BR->en, '-pt' aliases for en->pt-BR).
        const publishedLessonIds = getAllPublishedLessonSummaries()
          .filter((ref) => ref.direction === source)
          .map((ref) => ref.lessonSummary.id);

        expect(publishedLessonIds.length).toBe(getCanonicalLessonKeys().length);

        let cumulativeSourceVocab = 0;

        for (const lessonId of publishedLessonIds) {
          const lesson = resolveLessonData(lessonId);
          cumulativeSourceVocab += lesson.vocabulary.length;

          await act(async () => {
            harnessActions.setDirection(source);
          });

          await act(async () => {
            await harnessActions.markComplete(lessonId);
          });

          expect(getByTestId('current-direction').props.children).toBe(source);
          expect(Number(getByTestId('records-count').props.children)).toBe(cumulativeSourceVocab);

          // ADR-009: the other deck gets its own card for each new word, exactly once.
          // Review isolation between decks is tested in CourseContext.isolation.test.tsx.
          await act(async () => {
            harnessActions.setDirection(other);
          });
          expect(getByTestId('current-direction').props.children).toBe(other);
          expect(Number(getByTestId('records-count').props.children)).toBe(cumulativeSourceVocab);
        }
      }
    );
  });

  // =========================================================================
  // 8. Unit & Lesson Ordering and Internal Consistency
  // =========================================================================
  describe('8. Unit & Lesson Ordering and Internal Consistency', () => {
    it('maintains consistent unit ordering, belt progressions, and lesson sequences between directions', () => {
      const ptCourse = MOCK_COURSES['pt-BR->en'];
      const enCourse = MOCK_COURSES['en->pt-BR'];

      expect(ptCourse.units.length).toBe(enCourse.units.length);
      expect(ptCourse.units.length).toBe(3);

      ptCourse.units.forEach((ptUnit, uIdx) => {
        const enUnit = enCourse.units[uIdx];

        expect(ptUnit.belt).toBe(enUnit.belt);
        expect(ptUnit.lessons.length).toBe(enUnit.lessons.length);

        ptUnit.lessons.forEach((ptLesson, lIdx) => {
          const enLesson = enUnit.lessons[lIdx];

          // Check that en lesson id corresponds to pt lesson id with -pt suffix
          expect(enLesson.id).toBe(`${ptLesson.id}-pt`);
          expect(enLesson.conceptCount).toBe(ptLesson.conceptCount);
          expect(enLesson.estimatedMinutes).toBe(ptLesson.estimatedMinutes);

          // Verify lesson unitId points to unit number
          const canonicalData = resolveLessonData(ptLesson.id);
          expect(canonicalData.unitId).toBe(`unit-${uIdx + 1}`);
        });
      });
    });
  });

  // =========================================================================
  // 10. White Belt "My first class" Content Pack (issue #41)
  // =========================================================================
  describe('10. White Belt "My first class" Content Pack (issue #41)', () => {
    const WHITE_LEXICAL_IDS = [
      'vocab-white-teacher',
      'vocab-white-partner',
      'vocab-white-my-name-is',
      'vocab-white-again',
    ] as const;

    const WHITE_EXERCISE_IDS = [
      'ex-white-first-class-c1',
      'ex-white-first-class-c2',
      'ex-white-first-class-v1',
      'ex-white-first-class-v2',
    ] as const;

    const STORY_ID = 'story-white-first-class';
    const SCENARIO_ID = 'scn-white-first-class';

    it('all 4 new White Belt lexical items exist in the registry with belt "white"', () => {
      const { lexicalItems } = getContentSet();
      const itemMap = new Map(lexicalItems.map((i) => [i.id, i]));

      WHITE_LEXICAL_IDS.forEach((id) => {
        const item = itemMap.get(id);
        expect(item).toBeDefined();
        if (!item) throw new Error(`[Missing] Lexical item "${id}" not found in registry.`);
        expect(item.belt).toBe('white');
        expect(item.termEn.trim().length).toBeGreaterThan(0);
        expect(item.termPt.trim().length).toBeGreaterThan(0);
      });
    });

    it('story-white-first-class exists in the registry with exactly 5 pages', () => {
      const { stories } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      if (!story) throw new Error(`[Missing] Story "${STORY_ID}" not found in registry.`);
      expect(story.belt).toBe('white');
      expect(story.pages).toHaveLength(5);
      story.pages.forEach((page) => {
        expect(page.id.trim().length).toBeGreaterThan(0);
        expect(page.pt.trim().length).toBeGreaterThan(0);
        expect(page.tokens.length).toBeGreaterThan(0);
      });
    });

    it('scn-white-first-class exists with the expected nodes and two endings', () => {
      const { scenarios } = getContentSet();
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) throw new Error(`[Missing] Scenario "${SCENARIO_ID}" not found in registry.`);
      expect(scenario.belt).toBe('white');
      expect(scenario.startNodeId).toBe('arrive');
      const nodeIds = Object.keys(scenario.nodes);
      expect(nodeIds).toContain('arrive');
      expect(nodeIds).toContain('partner');
      expect(nodeIds).toContain('train');
      expect(nodeIds).toContain('good-end');
      expect(nodeIds).toContain('retry-end');
      const endings = Object.values(scenario.nodes)
        .filter((n) => n.ending !== undefined)
        .map((n) => n.ending);
      expect(endings).toContain('good');
      expect(endings).toContain('retry');
    });

    it('all 4 White Belt exercises exist in the registry', () => {
      const { exercises } = getContentSet();
      const exMap = new Map(exercises.map((e) => [e.id, e]));

      WHITE_EXERCISE_IDS.forEach((id) => {
        const ex = exMap.get(id);
        expect(ex).toBeDefined();
        if (!ex) throw new Error(`[Missing] Exercise "${id}" not found in registry.`);
        expect(ex.type).toBe('multiple-choice');
      });
    });

    it('every new White Belt lexical item has review.status "reviewed" with a named reviewer', () => {
      const { lexicalItems } = getContentSet();
      const itemMap = new Map(lexicalItems.map((i) => [i.id, i]));

      WHITE_LEXICAL_IDS.forEach((id) => {
        const item = itemMap.get(id);
        expect(item).toBeDefined();
        if (!item) return;
        expect(item.review.status).toBe('reviewed');
        expect(item.review.reviewer?.trim().length).toBeGreaterThan(0);
        if (!item.review.reviewer?.trim()) {
          throw new Error(
            `[Unreviewed] Lexical item "${id}" has status "reviewed" but no named reviewer.`
          );
        }
      });
    });

    it('story-white-first-class has review.status "reviewed" with a named reviewer', () => {
      const { stories } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      if (!story) return;
      expect(story.review.status).toBe('reviewed');
      expect(story.review.reviewer?.trim().length).toBeGreaterThan(0);
    });

    it('scn-white-first-class has review.status "reviewed" with a named reviewer', () => {
      const { scenarios } = getContentSet();
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) return;
      expect(scenario.review.status).toBe('reviewed');
      expect(scenario.review.reviewer?.trim().length).toBeGreaterThan(0);
    });

    it('every new White Belt word appears in at least 2 of: story tokens, scenario itemIds, exercise itemIds', () => {
      const { stories, scenarios, exercises } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID)!;
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID)!;
      const whiteExercises = exercises.filter((e) => WHITE_EXERCISE_IDS.includes(e.id as typeof WHITE_EXERCISE_IDS[number]));

      const storyItemIds = new Set(
        story?.pages.flatMap((p) => p.tokens.map((t) => t.itemId).filter(Boolean)) ?? []
      );
      const scenarioItemIds = new Set(
        scenario
          ? Object.values(scenario.nodes).flatMap((n) => n.choices.flatMap((c) => c.itemIds ?? []))
          : []
      );
      const exerciseItemIds = new Set(
        whiteExercises.flatMap((e) => ('itemIds' in e ? (e.itemIds as string[]) : []))
      );

      WHITE_LEXICAL_IDS.forEach((id) => {
        const inStory = storyItemIds.has(id);
        const inScenario = scenarioItemIds.has(id);
        const inExercise = exerciseItemIds.has(id);
        const count = [inStory, inScenario, inExercise].filter(Boolean).length;
        expect(count).toBeGreaterThanOrEqual(2);
        if (count < 2) {
          throw new Error(
            `[Coverage] "${id}" appears in only ${count} of 3 modes (story=${inStory}, scenario=${inScenario}, exercise=${inExercise}). Needs ≥2.`
          );
        }
      });
    });
  });

  // =========================================================================
  // 11. White Belt "Greetings" Content Pack (issue #77, P2.5-2)
  // =========================================================================
  describe('11. White Belt "Greetings" Content Pack (issue #77)', () => {
    const NEW_IDS = [
      'vocab-white-hello',
      'vocab-white-thank-you',
      'vocab-white-please',
      'vocab-white-well-done',
      'vocab-white-good',
      'vocab-white-go',
      'vocab-white-student',
      'vocab-white-goodbye',
    ] as const;
    const EXERCISE_IDS = [
      'ex-white-greetings-c1',
      'ex-white-greetings-c2',
      'ex-white-greetings-v1',
      'ex-white-greetings-v2',
    ] as const;
    const STORY_ID = 'story-white-greetings';
    const SCENARIO_ID = 'scn-white-greetings';

    it('all 8 new words exist with belt "white" and a Portuguese explanation', () => {
      const { lexicalItems } = getContentSet();
      const map = new Map(lexicalItems.map((i) => [i.id, i]));
      NEW_IDS.forEach((id) => {
        const item = map.get(id);
        expect(item).toBeDefined();
        expect(item?.belt).toBe('white');
        expect(item?.support?.pt?.trim().length).toBeGreaterThan(0);
      });
    });

    it('story has exactly 5 pages and points at its two comprehension exercises', () => {
      const story = getContentSet().stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      expect(story?.pages).toHaveLength(5);
      expect(story?.comprehensionExerciseIds).toEqual([EXERCISE_IDS[0], EXERCISE_IDS[1]]);
    });

    it('scenario has 3 decision nodes and a good and a retry ending', () => {
      const scenario = getContentSet().scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) return;
      const nodes = Object.values(scenario.nodes);
      expect(nodes.filter((n) => n.ending === undefined)).toHaveLength(3);
      const endings = nodes.filter((n) => n.ending !== undefined).map((n) => n.ending);
      expect(endings).toEqual(expect.arrayContaining(['good', 'retry']));
    });

    it('all 4 exercises exist and are multiple-choice', () => {
      const map = new Map(getContentSet().exercises.map((e) => [e.id, e]));
      EXERCISE_IDS.forEach((id) => {
        expect(map.get(id)?.type).toBe('multiple-choice');
      });
    });

    it('nothing is marked "reviewed" without a named reviewer (review gate)', () => {
      const { lexicalItems, stories, scenarios } = getContentSet();
      const reviewables = [
        ...lexicalItems.filter((i) => (NEW_IDS as readonly string[]).includes(i.id)),
        ...stories.filter((s) => s.id === STORY_ID),
        ...scenarios.filter((s) => s.id === SCENARIO_ID),
      ];
      expect(reviewables).toHaveLength(NEW_IDS.length + 2);
      reviewables.forEach((r) => {
        if (r.review.status === 'reviewed') {
          expect(r.review.reviewer?.trim().length).toBeGreaterThan(0);
        }
      });
    });

    it('every new word appears in at least 2 of: story, scenario, exercises', () => {
      const { stories, scenarios, exercises } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID)!;
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID)!;
      const inStory = new Set(story.pages.flatMap((p) => p.tokens.map((t) => t.itemId).filter(Boolean)));
      const inScenario = new Set(
        Object.values(scenario.nodes).flatMap((n) => n.choices.flatMap((c) => c.itemIds ?? []))
      );
      const inExercises = new Set(
        exercises.filter((e) => (EXERCISE_IDS as readonly string[]).includes(e.id)).flatMap((e) => e.itemIds ?? [])
      );
      NEW_IDS.forEach((id) => {
        const modes = [inStory.has(id), inScenario.has(id), inExercises.has(id)].filter(Boolean).length;
        expect({ id, enough: modes >= 2 }).toEqual({ id, enough: true });
      });
    });

    it('games-white-greetings has a sentence-builder and a matching-pairs exercise that reference real words', () => {
      const set = EXERCISE_SETS['games-white-greetings'];
      expect(set).toBeDefined();
      expect(set.exercises.map((e) => e.type)).toEqual(['sentence-builder', 'matching-pairs']);
      const known = new Set(getContentSet().lexicalItems.map((i) => i.id));
      set.exercises.forEach((e) => {
        (e.itemIds ?? []).forEach((id) => expect(known.has(id)).toBe(true));
      });
      const mp = set.exercises.find((e) => e.type === 'matching-pairs');
      if (mp?.type === 'matching-pairs') {
        expect(mp.pairs.length).toBeGreaterThanOrEqual(2);
        expect(mp.pairs.length).toBeLessThanOrEqual(8);
      }
    });

    it('validateRegistry reports no issues with the pack loaded', () => {
      expect(validateRegistry()).toEqual([]);
    });
  });

  // =========================================================================
  // 12. White Belt "Numbers & Time" Content Pack (issue #78, P2.5-3)
  // =========================================================================
  describe('12. White Belt "Numbers & Time" Content Pack (issue #78)', () => {
    const NEW_IDS = [
      'vocab-white-six',
      'vocab-white-seven',
      'vocab-white-eight',
      'vocab-white-nine',
      'vocab-white-ten',
      'vocab-white-start',
      'vocab-white-finish',
      'vocab-white-time',
    ] as const;
    const EXERCISE_IDS = [
      'ex-white-numbers-c1',
      'ex-white-numbers-c2',
      'ex-white-numbers-v1',
      'ex-white-numbers-v2',
    ] as const;
    const STORY_ID = 'story-white-numbers';
    const SCENARIO_ID = 'scn-white-numbers';

    it('all 8 new words exist with belt "white" and a Portuguese explanation', () => {
      const { lexicalItems } = getContentSet();
      const map = new Map(lexicalItems.map((i) => [i.id, i]));
      NEW_IDS.forEach((id) => {
        const item = map.get(id);
        expect(item).toBeDefined();
        expect(item?.belt).toBe('white');
        expect(item?.support?.pt?.trim().length).toBeGreaterThan(0);
      });
    });

    it('story has exactly 5 pages and points at its two comprehension exercises', () => {
      const story = getContentSet().stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      expect(story?.pages).toHaveLength(5);
      expect(story?.comprehensionExerciseIds).toEqual([EXERCISE_IDS[0], EXERCISE_IDS[1]]);
    });

    it('scenario has 3 decision nodes and a good and a retry ending', () => {
      const scenario = getContentSet().scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) return;
      const nodes = Object.values(scenario.nodes);
      expect(nodes.filter((n) => n.ending === undefined)).toHaveLength(3);
      const endings = nodes.filter((n) => n.ending !== undefined).map((n) => n.ending);
      expect(endings).toEqual(expect.arrayContaining(['good', 'retry']));
    });

    it('all 4 exercises exist and are multiple-choice', () => {
      const map = new Map(getContentSet().exercises.map((e) => [e.id, e]));
      EXERCISE_IDS.forEach((id) => {
        expect(map.get(id)?.type).toBe('multiple-choice');
      });
    });

    it('nothing is marked "reviewed" without a named reviewer (review gate)', () => {
      const { lexicalItems, stories, scenarios } = getContentSet();
      const reviewables = [
        ...lexicalItems.filter((i) => (NEW_IDS as readonly string[]).includes(i.id)),
        ...stories.filter((s) => s.id === STORY_ID),
        ...scenarios.filter((s) => s.id === SCENARIO_ID),
      ];
      expect(reviewables).toHaveLength(NEW_IDS.length + 2);
      reviewables.forEach((r) => {
        if (r.review.status === 'reviewed') {
          expect(r.review.reviewer?.trim().length).toBeGreaterThan(0);
        }
      });
    });

    it('every new word appears in at least 2 of: story, scenario, exercises', () => {
      const { stories, scenarios, exercises } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID)!;
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID)!;
      const inStory = new Set(story.pages.flatMap((p) => p.tokens.map((t) => t.itemId).filter(Boolean)));
      const inScenario = new Set(
        Object.values(scenario.nodes).flatMap((n) => n.choices.flatMap((c) => c.itemIds ?? []))
      );
      const inExercises = new Set(
        exercises.filter((e) => (EXERCISE_IDS as readonly string[]).includes(e.id)).flatMap((e) => e.itemIds ?? [])
      );
      NEW_IDS.forEach((id) => {
        const modes = [inStory.has(id), inScenario.has(id), inExercises.has(id)].filter(Boolean).length;
        expect({ id, enough: modes >= 2 }).toEqual({ id, enough: true });
      });
    });

    it('games-white-numbers has a sentence-builder and a matching-pairs exercise that reference real words', () => {
      const set = EXERCISE_SETS['games-white-numbers'];
      expect(set).toBeDefined();
      expect(set.exercises.map((e) => e.type)).toEqual(['sentence-builder', 'matching-pairs']);
      const known = new Set(getContentSet().lexicalItems.map((i) => i.id));
      set.exercises.forEach((e) => {
        (e.itemIds ?? []).forEach((id) => expect(known.has(id)).toBe(true));
      });
      const mp = set.exercises.find((e) => e.type === 'matching-pairs');
      if (mp?.type === 'matching-pairs') {
        expect(mp.pairs.length).toBeGreaterThanOrEqual(2);
        expect(mp.pairs.length).toBeLessThanOrEqual(8);
      }
    });

    it('validateRegistry reports no issues with the pack loaded', () => {
      expect(validateRegistry()).toEqual([]);
    });
  });

  // =========================================================================
  // 13. White Belt "Body" Content Pack (issue #79, P2.5-4)
  // =========================================================================
  describe('13. White Belt "Body" Content Pack (issue #79)', () => {
    const NEW_IDS = [
      'vocab-white-arm',
      'vocab-white-leg',
      'vocab-white-hand',
      'vocab-white-back',
      'vocab-white-neck',
      'vocab-white-hip',
    ] as const;
    const EXERCISE_IDS = [
      'ex-white-body-c1',
      'ex-white-body-c2',
      'ex-white-body-v1',
      'ex-white-body-v2',
    ] as const;
    const STORY_ID = 'story-white-body';
    const SCENARIO_ID = 'scn-white-body';

    it('all 6 new words exist with belt "white" and a Portuguese explanation', () => {
      const { lexicalItems } = getContentSet();
      const map = new Map(lexicalItems.map((i) => [i.id, i]));
      NEW_IDS.forEach((id) => {
        const item = map.get(id);
        expect(item).toBeDefined();
        expect(item?.belt).toBe('white');
        expect(item?.support?.pt?.trim().length).toBeGreaterThan(0);
      });
    });

    it('story has exactly 5 pages and points at its two comprehension exercises', () => {
      const story = getContentSet().stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      expect(story?.pages).toHaveLength(5);
      expect(story?.comprehensionExerciseIds).toEqual([EXERCISE_IDS[0], EXERCISE_IDS[1]]);
    });

    it('scenario has 3 decision nodes and a good and a retry ending', () => {
      const scenario = getContentSet().scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) return;
      const nodes = Object.values(scenario.nodes);
      expect(nodes.filter((n) => n.ending === undefined)).toHaveLength(3);
      const endings = nodes.filter((n) => n.ending !== undefined).map((n) => n.ending);
      expect(endings).toEqual(expect.arrayContaining(['good', 'retry']));
    });

    it('all 4 exercises exist and are multiple-choice', () => {
      const map = new Map(getContentSet().exercises.map((e) => [e.id, e]));
      EXERCISE_IDS.forEach((id) => {
        expect(map.get(id)?.type).toBe('multiple-choice');
      });
    });

    it('nothing is marked "reviewed" without a named reviewer (review gate)', () => {
      const { lexicalItems, stories, scenarios } = getContentSet();
      const reviewables = [
        ...lexicalItems.filter((i) => (NEW_IDS as readonly string[]).includes(i.id)),
        ...stories.filter((s) => s.id === STORY_ID),
        ...scenarios.filter((s) => s.id === SCENARIO_ID),
      ];
      expect(reviewables).toHaveLength(NEW_IDS.length + 2);
      reviewables.forEach((r) => {
        if (r.review.status === 'reviewed') {
          expect(r.review.reviewer?.trim().length).toBeGreaterThan(0);
        }
      });
    });

    it('every new word appears in at least 2 of: story, scenario, exercises', () => {
      const { stories, scenarios, exercises } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID)!;
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID)!;
      const inStory = new Set(story.pages.flatMap((p) => p.tokens.map((t) => t.itemId).filter(Boolean)));
      const inScenario = new Set(
        Object.values(scenario.nodes).flatMap((n) => n.choices.flatMap((c) => c.itemIds ?? []))
      );
      const inExercises = new Set(
        exercises.filter((e) => (EXERCISE_IDS as readonly string[]).includes(e.id)).flatMap((e) => e.itemIds ?? [])
      );
      NEW_IDS.forEach((id) => {
        const modes = [inStory.has(id), inScenario.has(id), inExercises.has(id)].filter(Boolean).length;
        expect({ id, enough: modes >= 2 }).toEqual({ id, enough: true });
      });
    });

    it('games-white-body has a sentence-builder and a matching-pairs exercise that reference real words', () => {
      const set = EXERCISE_SETS['games-white-body'];
      expect(set).toBeDefined();
      expect(set.exercises.map((e) => e.type)).toEqual(['sentence-builder', 'matching-pairs']);
      const known = new Set(getContentSet().lexicalItems.map((i) => i.id));
      set.exercises.forEach((e) => {
        (e.itemIds ?? []).forEach((id) => expect(known.has(id)).toBe(true));
      });
      const mp = set.exercises.find((e) => e.type === 'matching-pairs');
      if (mp?.type === 'matching-pairs') {
        expect(mp.pairs.length).toBeGreaterThanOrEqual(2);
        expect(mp.pairs.length).toBeLessThanOrEqual(8);
      }
    });

    it('validateRegistry reports no issues with the pack loaded', () => {
      expect(validateRegistry()).toEqual([]);
    });
  });

  // =========================================================================
  // 14. White Belt "Actions & Positions" Content Pack (issue #80, P2.5-5)
  // =========================================================================
  describe('14. White Belt "Actions & Positions" Content Pack (issue #80)', () => {
    const NEW_IDS = [
      'vocab-white-breathe',
      'vocab-white-push',
      'vocab-white-pull',
      'vocab-white-hold',
      'vocab-white-move',
      'vocab-white-guard',
      'vocab-white-mount',
      'vocab-white-side-control',
    ] as const;
    const EXERCISE_IDS = [
      'ex-white-actions-c1',
      'ex-white-actions-c2',
      'ex-white-actions-v1',
      'ex-white-actions-v2',
    ] as const;
    const STORY_ID = 'story-white-actions';
    const SCENARIO_ID = 'scn-white-actions';

    it('all 8 new words exist with belt "white" and a Portuguese explanation', () => {
      const { lexicalItems } = getContentSet();
      const map = new Map(lexicalItems.map((i) => [i.id, i]));
      NEW_IDS.forEach((id) => {
        const item = map.get(id);
        expect(item).toBeDefined();
        expect(item?.belt).toBe('white');
        expect(item?.support?.pt?.trim().length).toBeGreaterThan(0);
      });
    });

    it('story has exactly 5 pages and points at its two comprehension exercises', () => {
      const story = getContentSet().stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      expect(story?.pages).toHaveLength(5);
      expect(story?.comprehensionExerciseIds).toEqual([EXERCISE_IDS[0], EXERCISE_IDS[1]]);
    });

    it('scenario has 3 decision nodes and a good and a retry ending', () => {
      const scenario = getContentSet().scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) return;
      const nodes = Object.values(scenario.nodes);
      expect(nodes.filter((n) => n.ending === undefined)).toHaveLength(3);
      const endings = nodes.filter((n) => n.ending !== undefined).map((n) => n.ending);
      expect(endings).toEqual(expect.arrayContaining(['good', 'retry']));
    });

    it('all 4 exercises exist and are multiple-choice', () => {
      const map = new Map(getContentSet().exercises.map((e) => [e.id, e]));
      EXERCISE_IDS.forEach((id) => {
        expect(map.get(id)?.type).toBe('multiple-choice');
      });
    });

    it('nothing is marked "reviewed" without a named reviewer (review gate)', () => {
      const { lexicalItems, stories, scenarios } = getContentSet();
      const reviewables = [
        ...lexicalItems.filter((i) => (NEW_IDS as readonly string[]).includes(i.id)),
        ...stories.filter((s) => s.id === STORY_ID),
        ...scenarios.filter((s) => s.id === SCENARIO_ID),
      ];
      expect(reviewables).toHaveLength(NEW_IDS.length + 2);
      reviewables.forEach((r) => {
        if (r.review.status === 'reviewed') {
          expect(r.review.reviewer?.trim().length).toBeGreaterThan(0);
        }
      });
    });

    it('every new word appears in at least 2 of: story, scenario, exercises', () => {
      const { stories, scenarios, exercises } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID)!;
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID)!;
      const inStory = new Set(story.pages.flatMap((p) => p.tokens.map((t) => t.itemId).filter(Boolean)));
      const inScenario = new Set(
        Object.values(scenario.nodes).flatMap((n) => n.choices.flatMap((c) => c.itemIds ?? []))
      );
      const inExercises = new Set(
        exercises.filter((e) => (EXERCISE_IDS as readonly string[]).includes(e.id)).flatMap((e) => e.itemIds ?? [])
      );
      NEW_IDS.forEach((id) => {
        const modes = [inStory.has(id), inScenario.has(id), inExercises.has(id)].filter(Boolean).length;
        expect({ id, enough: modes >= 2 }).toEqual({ id, enough: true });
      });
    });

    it('games-white-actions has a sentence-builder and a matching-pairs exercise that reference real words', () => {
      const set = EXERCISE_SETS['games-white-actions'];
      expect(set).toBeDefined();
      expect(set.exercises.map((e) => e.type)).toEqual(['sentence-builder', 'matching-pairs']);
      const known = new Set(getContentSet().lexicalItems.map((i) => i.id));
      set.exercises.forEach((e) => {
        (e.itemIds ?? []).forEach((id) => expect(known.has(id)).toBe(true));
      });
      const mp = set.exercises.find((e) => e.type === 'matching-pairs');
      if (mp?.type === 'matching-pairs') {
        expect(mp.pairs.length).toBeGreaterThanOrEqual(2);
        expect(mp.pairs.length).toBeLessThanOrEqual(8);
      }
    });

    it('validateRegistry reports no issues with the pack loaded', () => {
      expect(validateRegistry()).toEqual([]);
    });
  });

  // =========================================================================
  // 15. White Belt "Communication" Content Pack (issue #81, P2.5-6)
  // =========================================================================
  describe('15. White Belt "Communication" Content Pack (issue #81)', () => {
    const NEW_IDS = [
      'vocab-white-i-dont-understand',
      'vocab-white-help',
      'vocab-white-wait',
      'vocab-white-tired',
      'vocab-white-ok',
      'vocab-white-it-hurts',
      'vocab-white-you',
      'vocab-white-we',
    ] as const;
    const EXERCISE_IDS = [
      'ex-white-communication-c1',
      'ex-white-communication-c2',
      'ex-white-communication-v1',
      'ex-white-communication-v2',
    ] as const;
    const STORY_ID = 'story-white-communication';
    const SCENARIO_ID = 'scn-white-communication';

    it('all 8 new words exist with belt "white" and a Portuguese explanation', () => {
      const { lexicalItems } = getContentSet();
      const map = new Map(lexicalItems.map((i) => [i.id, i]));
      NEW_IDS.forEach((id) => {
        const item = map.get(id);
        expect(item).toBeDefined();
        expect(item?.belt).toBe('white');
        expect(item?.support?.pt?.trim().length).toBeGreaterThan(0);
      });
    });

    it('story has exactly 5 pages and points at its two comprehension exercises', () => {
      const story = getContentSet().stories.find((s) => s.id === STORY_ID);
      expect(story).toBeDefined();
      expect(story?.pages).toHaveLength(5);
      expect(story?.comprehensionExerciseIds).toEqual([EXERCISE_IDS[0], EXERCISE_IDS[1]]);
    });

    it('scenario has 3 decision nodes and a good and a retry ending', () => {
      const scenario = getContentSet().scenarios.find((s) => s.id === SCENARIO_ID);
      expect(scenario).toBeDefined();
      if (!scenario) return;
      const nodes = Object.values(scenario.nodes);
      expect(nodes.filter((n) => n.ending === undefined)).toHaveLength(3);
      const endings = nodes.filter((n) => n.ending !== undefined).map((n) => n.ending);
      expect(endings).toEqual(expect.arrayContaining(['good', 'retry']));
    });

    it('all 4 exercises exist and are multiple-choice', () => {
      const map = new Map(getContentSet().exercises.map((e) => [e.id, e]));
      EXERCISE_IDS.forEach((id) => {
        expect(map.get(id)?.type).toBe('multiple-choice');
      });
    });

    it('nothing is marked "reviewed" without a named reviewer (review gate)', () => {
      const { lexicalItems, stories, scenarios } = getContentSet();
      const reviewables = [
        ...lexicalItems.filter((i) => (NEW_IDS as readonly string[]).includes(i.id)),
        ...stories.filter((s) => s.id === STORY_ID),
        ...scenarios.filter((s) => s.id === SCENARIO_ID),
      ];
      expect(reviewables).toHaveLength(NEW_IDS.length + 2);
      reviewables.forEach((r) => {
        if (r.review.status === 'reviewed') {
          expect(r.review.reviewer?.trim().length).toBeGreaterThan(0);
        }
      });
    });

    it('every new word appears in at least 2 of: story, scenario, exercises', () => {
      const { stories, scenarios, exercises } = getContentSet();
      const story = stories.find((s) => s.id === STORY_ID)!;
      const scenario = scenarios.find((s) => s.id === SCENARIO_ID)!;
      const inStory = new Set(story.pages.flatMap((p) => p.tokens.map((t) => t.itemId).filter(Boolean)));
      const inScenario = new Set(
        Object.values(scenario.nodes).flatMap((n) => n.choices.flatMap((c) => c.itemIds ?? []))
      );
      const inExercises = new Set(
        exercises.filter((e) => (EXERCISE_IDS as readonly string[]).includes(e.id)).flatMap((e) => e.itemIds ?? [])
      );
      NEW_IDS.forEach((id) => {
        const modes = [inStory.has(id), inScenario.has(id), inExercises.has(id)].filter(Boolean).length;
        expect({ id, enough: modes >= 2 }).toEqual({ id, enough: true });
      });
    });

    it('games-white-communication has a sentence-builder and a matching-pairs exercise that reference real words', () => {
      const set = EXERCISE_SETS['games-white-communication'];
      expect(set).toBeDefined();
      expect(set.exercises.map((e) => e.type)).toEqual(['sentence-builder', 'matching-pairs']);
      const known = new Set(getContentSet().lexicalItems.map((i) => i.id));
      set.exercises.forEach((e) => {
        (e.itemIds ?? []).forEach((id) => expect(known.has(id)).toBe(true));
      });
      const mp = set.exercises.find((e) => e.type === 'matching-pairs');
      if (mp?.type === 'matching-pairs') {
        expect(mp.pairs.length).toBeGreaterThanOrEqual(2);
        expect(mp.pairs.length).toBeLessThanOrEqual(8);
      }
    });

    it('validateRegistry reports no issues with the pack loaded', () => {
      expect(validateRegistry()).toEqual([]);
    });
  });

  describe('9. Content Registry Validators (ADR-008, issue #38)', () => {
    it('the whole content registry passes every content validator', () => {
      const issues = validateRegistry();
      // On failure, the issue messages say exactly what to fix.
      expect(issues.map((i) => `${i.code} in ${i.contentId}: ${i.message}`)).toEqual([]);
    });

    it('validation runs over real registry content (a broken story would be caught)', () => {
      const brokenStory: Story = {
        id: 'story-white-broken',
        belt: 'white',
        title: { en: 'Broken', pt: 'Quebrada' },
        pages: [{ id: 'p1', pt: '', tokens: [{ text: 'Shrimp', itemId: 'vocab-2-2-1' }] }],
        comprehensionExerciseIds: [],
        review: { status: 'draft' },
      };
      const content = getContentSet();
      const issues = validateAll({ ...content, stories: [...content.stories, brokenStory] }, contentIndex);
      // vocab-2-2-1 is a Blue Belt item used in White Belt content.
      expect(issues.map((i) => i.code)).toEqual(['belt-ceiling']);
    });
  });
});
