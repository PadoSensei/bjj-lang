/**
 * Curriculum review page: /curriculum
 *
 * An editor tool for the owner and content reviewers, not part of the learner
 * app: no learner screen links here, and it reads no learner data. It shows
 * every piece of content in the registry, by belt, with English and Portuguese
 * side by side, review status and validation issues.
 */
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { getContentSet, validateRegistry } from '../src/content/registry';
import {
  BELT_ORDER,
  CurriculumFilters,
  CurriculumWordRow,
  buildCurriculumReport,
  filterCurriculumItems,
  lessonTitlesFromLegacy,
} from '../src/content/curriculumReport';
import { buildCoverage, type CanDoCoverage, type CoverageStatus } from '../src/content/coverage';
import { loadTargets } from '../src/content/targets';
import { MOCK_LESSONS } from '../src/data/mockLessons';
import type { Belt } from '../src/domain/content/types';
import { colors } from '../src/theme/tokens';

const beltLabel = (belt: Belt) => colors.belts[belt].label;

/** Same value as `ink-muted` in tailwind.config.js (inline because a placeholder colour is a prop). */
const INK_MUTED = '#6B665C';

/** Chips and the search box are at least 44dp tall, like every other control. */
const CHIP_STYLE = { minHeight: 44 } as const;
const SEARCH_STYLE = { minHeight: 44 } as const;

// Class names shared across the page (dojo style: thin lines, no shadows).
const ROW = 'mb-2 gap-1 rounded-md border border-line bg-panel p-3';
const PAIR = 'flex-row gap-3';
const HALF = 'flex-1';
const TERM = 'font-body-semibold text-body text-ink';
const BODY = 'font-body text-body-sm text-ink';
const META = 'font-body text-body-sm text-ink-muted';
const SECTION_TITLE = 'mb-2 mt-6 font-heading text-h2 text-ink';

function Chip({ label, selected, onPress, testID }: { label: string; selected: boolean; onPress: () => void; testID: string }) {
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`justify-center rounded-sm border border-ink px-3 ${selected ? 'bg-ink' : 'bg-transparent active:bg-line'}`}
      style={CHIP_STYLE}
    >
      <Text className={`font-body-semibold text-body-sm ${selected ? 'text-paper' : 'text-ink'}`}>{label}</Text>
    </Pressable>
  );
}

function Stat({ label, value, testID }: { label: string; value: number; testID: string }) {
  return (
    <View className="min-w-[88px] rounded-md border border-line bg-panel p-2">
      <Text className="font-heading text-h3 text-ink" testID={testID}>
        {value}
      </Text>
      <Text className={META}>{label}</Text>
    </View>
  );
}

/** Status is told by a mark and a word, never by colour alone. */
const STATUS_LABEL: Record<CoverageStatus, string> = { covered: '✓ Covered', thin: '~ Thin', missing: '✕ Missing' };

function CanDoRow({ row }: { row: CanDoCoverage }) {
  const id = `coverage-cando-${row.id}`;
  return (
    <View className={ROW} testID={id}>
      <View className={PAIR}>
        <Text className={`${TERM} ${HALF}`}>{row.text.en}</Text>
        <Text className={`${TERM} ${HALF}`}>{row.text.pt}</Text>
      </View>
      <Text className={META}>
        {row.id} · <Text testID={`coverage-status-${row.id}`}>{STATUS_LABEL[row.status]}</Text> · items {row.items}/
        {row.required.minItems} · exercises {row.exercises}/{row.required.minExercises} · types {row.exerciseTypes}/
        {row.required.minExerciseTypes}
      </Text>
    </View>
  );
}

function WordRow({ word }: { word: CurriculumWordRow }) {
  const id = `curriculum-word-${word.id}`;
  return (
    <View className={ROW} testID={id}>
      <View className={PAIR}>
        <View className={HALF}>
          <Text className="font-body-semibold text-body-sm text-ink-muted">EN</Text>
          <Text className={TERM} testID={`${id}-en`}>
            {word.en}
          </Text>
        </View>
        <View className={HALF}>
          <Text className="font-body-semibold text-body-sm text-ink-muted">PT</Text>
          <Text className={TERM} testID={`${id}-pt`}>
            {word.pt}
          </Text>
        </View>
      </View>
      {word.explanationPt ? (
        <Text className="font-body text-body-sm text-ink-muted" testID={`${id}-explanation`}>
          {word.explanationPt}
        </Text>
      ) : (
        <Text className="font-body-semibold text-body-sm text-vermilion">No Portuguese explanation</Text>
      )}
      <Text className={META}>
        {word.id} · {word.cefr} · {word.reviewable ? 'flashcard' : 'not a flashcard'} ·{' '}
        <Text testID={`${id}-status`}>{word.status}</Text>
        {word.reviewer ? ` by ${word.reviewer}` : ''}
        {word.lessonIds.length > 0 ? ` · ${word.lessonIds.join(', ')}` : ''}
      </Text>
    </View>
  );
}

export default function CurriculumScreen() {
  const report = useMemo(
    () => buildCurriculumReport(getContentSet(), validateRegistry(), lessonTitlesFromLegacy(MOCK_LESSONS)),
    []
  );
  const coverage = useMemo(() => buildCoverage(loadTargets(), getContentSet()), []);
  const [filters, setFilters] = useState<CurriculumFilters>({});

  const presentBelts = report.belts.map((section) => section.belt);
  const allWords = report.belts.flatMap((section) => section.words);
  const shown = filterCurriculumItems(allWords, filters);

  return (
    <ScrollView
      className="flex-1 bg-paper"
      contentContainerClassName="w-full max-w-[1100px] self-center p-4 pb-12"
      testID="curriculum-screen"
    >
      <Text className="font-heading text-h1 text-ink" accessibilityRole="header">
        Curriculum review
      </Text>
      <Text className="mb-3 mt-1 font-body text-body-sm text-ink-muted">
        Everything in the content registry. Editor tool: not part of the learner app.
      </Text>

      <View className="mb-3 flex-row flex-wrap gap-2">
        <Stat label="words" value={report.totals.words} testID="curriculum-total-words" />
        <Stat label="lessons" value={report.totals.lessons} testID="curriculum-total-lessons" />
        <Stat label="exercises" value={report.totals.exercises} testID="curriculum-total-exercises" />
        <Stat label="stories" value={report.totals.stories} testID="curriculum-total-stories" />
        <Stat label="adventures" value={report.totals.scenarios} testID="curriculum-total-scenarios" />
        <Stat label="reviewed" value={report.totals.reviewed} testID="curriculum-total-reviewed" />
        <Stat label="draft" value={report.totals.draft} testID="curriculum-total-draft" />
        <Stat label="issues" value={report.totals.issues} testID="curriculum-total-issues" />
      </View>

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Validation
      </Text>
      {report.issues.length === 0 ? (
        <Text className="font-body-semibold text-body-sm text-success" testID="curriculum-no-issues">
          No validation issues.
        </Text>
      ) : (
        report.issues.map((issue, index) => (
          <Text key={index} className="mb-1 font-body-semibold text-body-sm text-vermilion" testID={`curriculum-issue-${index}`}>
            {issue.code}
            {' in '}
            {issue.contentId}
            {': '}
            {issue.message}
          </Text>
        ))
      )}

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Coverage
      </Text>
      <Text className={META} testID="coverage-note">
        Targets: {coverage.status}. Counts registry exercises only (multiple choice and recall); games, stories and
        adventures are not counted yet, and older lesson exercises list no words.
      </Text>
      {coverage.levels.map((level) => (
        <View key={level.level} className="mt-3" testID={`coverage-level-${level.level}`}>
          <Text className="mb-1 font-heading text-h3 text-ink" accessibilityRole="header">
            {level.level} ({level.belt})
          </Text>
          <Text className={`${META} mb-2`} testID={`coverage-summary-${level.level}`}>
            {level.items} of {level.plannedItems} planned words · covered {level.covered} · thin {level.thin} · missing{' '}
            {level.missing}
          </Text>
          {level.canDos.map((row) => (
            <CanDoRow key={row.id} row={row} />
          ))}
        </View>
      ))}

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Words
      </Text>
      <View className="mb-2 flex-row flex-wrap gap-2">
        <Chip label="All belts" selected={!filters.belt} onPress={() => setFilters({ ...filters, belt: undefined })} testID="curriculum-filter-belt-all" />
        {BELT_ORDER.filter((b) => presentBelts.includes(b)).map((belt) => (
          <Chip
            key={belt}
            label={beltLabel(belt)}
            selected={filters.belt === belt}
            onPress={() => setFilters({ ...filters, belt })}
            testID={`curriculum-filter-belt-${belt}`}
          />
        ))}
      </View>
      <View className="mb-2 flex-row flex-wrap gap-2">
        <Chip label="Any status" selected={!filters.status} onPress={() => setFilters({ ...filters, status: undefined })} testID="curriculum-filter-status-all" />
        <Chip label="Draft" selected={filters.status === 'draft'} onPress={() => setFilters({ ...filters, status: 'draft' })} testID="curriculum-filter-status-draft" />
        <Chip label="Reviewed" selected={filters.status === 'reviewed'} onPress={() => setFilters({ ...filters, status: 'reviewed' })} testID="curriculum-filter-status-reviewed" />
      </View>
      <TextInput
        className="mb-2 rounded-sm border border-line bg-panel px-3 font-body text-body text-ink"
        style={SEARCH_STYLE}
        placeholder="Search ID, English or Portuguese"
        placeholderTextColor={INK_MUTED}
        value={filters.query ?? ''}
        onChangeText={(query) => setFilters({ ...filters, query })}
        accessibilityLabel="Search words"
        autoCapitalize="none"
        autoCorrect={false}
        testID="curriculum-search"
      />
      <Text className={META}>
        Showing <Text testID="curriculum-shown-count">{shown.length}</Text> of {allWords.length} words
      </Text>

      {shown.length === 0 ? (
        <Text className={META} testID="curriculum-no-matches">
          No words match these filters.
        </Text>
      ) : (
        BELT_ORDER.filter((belt) => shown.some((w) => w.belt === belt)).map((belt) => (
          <View key={belt} className="mt-3">
            <Text className="mb-2 font-heading text-h3 text-ink" testID={`curriculum-belt-heading-${belt}`} accessibilityRole="header">
              {beltLabel(belt)}
            </Text>
            {shown
              .filter((w) => w.belt === belt)
              .map((word) => (
                <WordRow key={word.id} word={word} />
              ))}
          </View>
        ))
      )}

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Lessons
      </Text>
      {report.belts.flatMap((section) =>
        section.lessons.map((lesson) => (
          <View key={lesson.id} className={ROW} testID={`curriculum-lesson-${lesson.id}`}>
            <View className={PAIR}>
              <Text className={`${TERM} ${HALF}`} testID={`curriculum-lesson-${lesson.id}-title-en`}>
                {lesson.title?.en ?? lesson.id}
              </Text>
              <Text className={`${TERM} ${HALF}`} testID={`curriculum-lesson-${lesson.id}-title-pt`}>
                {lesson.title?.pt ?? lesson.id}
              </Text>
            </View>
            <Text className={META}>
              {lesson.id} · {beltLabel(section.belt)} · words: {lesson.itemIds.join(', ')} · exercises:{' '}
              {lesson.exerciseIds.join(', ')}
            </Text>
          </View>
        ))
      )}

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Exercises
      </Text>
      {report.exercises.map((exercise) => {
        const id = `curriculum-exercise-${exercise.id}`;
        return (
          <View key={exercise.id} className={ROW} testID="curriculum-exercise-row">
            <View className={PAIR}>
              <Text className={`${BODY} ${HALF}`} testID={`${id}-prompt-en`}>
                {exercise.prompt.en}
              </Text>
              <Text className={`${BODY} ${HALF}`} testID={`${id}-prompt-pt`}>
                {exercise.prompt.pt}
              </Text>
            </View>
            <Text className={META}>
              {exercise.id} · {exercise.type} · answer: {exercise.answer.en} | {exercise.answer.pt}
            </Text>
          </View>
        );
      })}

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Stories
      </Text>
      {report.stories.length === 0 ? (
        <Text className={META} testID="curriculum-stories-empty">
          None yet.
        </Text>
      ) : (
        report.stories.map((story) => (
          <View key={story.id} className={ROW} testID={`curriculum-story-${story.id}`}>
            <View className={PAIR}>
              <Text className={`${TERM} ${HALF}`}>{story.title.en}</Text>
              <Text className={`${TERM} ${HALF}`}>{story.title.pt}</Text>
            </View>
            {story.pages.map((page) => (
              <View key={page.id} className={PAIR}>
                <Text className={`${BODY} ${HALF}`}>
                  {page.tokens
                    .map((t) => t.text)
                    .join(' ')
                    .replace(/\s+([.,!?;:])/g, '$1')}
                </Text>
                <Text className={`${BODY} ${HALF}`}>{page.pt}</Text>
              </View>
            ))}
            <Text className={META}>
              {story.id} · {beltLabel(story.belt)} · {story.review.status}
            </Text>
          </View>
        ))
      )}

      <Text className={SECTION_TITLE} accessibilityRole="header">
        Adventures
      </Text>
      {report.scenarios.length === 0 ? (
        <Text className={META} testID="curriculum-scenarios-empty">
          None yet.
        </Text>
      ) : (
        report.scenarios.map((scenario) => (
          <View key={scenario.id} className={ROW} testID={`curriculum-scenario-${scenario.id}`}>
            <View className={PAIR}>
              <Text className={`${TERM} ${HALF}`}>{scenario.title.en}</Text>
              <Text className={`${TERM} ${HALF}`}>{scenario.title.pt}</Text>
            </View>
            {Object.entries(scenario.nodes).map(([nodeId, node]) => (
              <View key={nodeId} className="mt-1 gap-1">
                <View className={PAIR}>
                  <Text className={`${BODY} ${HALF}`}>
                    {nodeId}: {node.narrative.en}
                  </Text>
                  <Text className={`${BODY} ${HALF}`}>{node.narrative.pt}</Text>
                </View>
                {node.choices.map((choice) => (
                  <View key={choice.id} className={PAIR} testID={`curriculum-choice-${scenario.id}-${choice.id}`}>
                    <Text className={`${META} ${HALF}`}>
                      → {choice.text} (to {choice.nextNodeId}) · feedback: {choice.feedback.en}
                    </Text>
                    <Text className={`${META} ${HALF}`}>{choice.feedback.pt}</Text>
                  </View>
                ))}
                {node.ending ? <Text className={META}>ending: {node.ending}</Text> : null}
              </View>
            ))}
            <Text className={META}>
              {scenario.id} · {beltLabel(scenario.belt)} · {scenario.review.status}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}
