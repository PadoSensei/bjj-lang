/**
 * Content packs: themed sets of new content in JSON (ADR-008).
 *
 * A pack lives in content/curriculum/<belt>/<theme>/ as four files:
 * lexicon.json (new words, plus annotations on existing words), exercises.json,
 * story.json and scenario.json. Each file is validated on load with an error
 * that names the file and field. The registry adds every pack after seeding
 * the legacy lessons.
 */
import {
  AnnotationSchema,
  ExercisesFileSchema,
  LexiconFileSchema,
  ScenarioFileSchema,
  StoryFileSchema,
  parseContentFile,
} from '../data/contentSchema';
import type { Exercise, LexicalItem, Scenario, Story } from '../domain/content/types';
import type { z } from 'zod';

import whiteFirstClassLexicon from '../../content/curriculum/white/first-class/lexicon.json';
import whiteFirstClassExercises from '../../content/curriculum/white/first-class/exercises.json';
import whiteFirstClassStory from '../../content/curriculum/white/first-class/story.json';
import whiteFirstClassScenario from '../../content/curriculum/white/first-class/scenario.json';

import whiteGreetingsLexicon from '../../content/curriculum/white/greetings/lexicon.json';
import whiteGreetingsExercises from '../../content/curriculum/white/greetings/exercises.json';
import whiteGreetingsStory from '../../content/curriculum/white/greetings/story.json';
import whiteGreetingsScenario from '../../content/curriculum/white/greetings/scenario.json';

import whiteNumbersLexicon from '../../content/curriculum/white/numbers/lexicon.json';
import whiteNumbersExercises from '../../content/curriculum/white/numbers/exercises.json';
import whiteNumbersStory from '../../content/curriculum/white/numbers/story.json';
import whiteNumbersScenario from '../../content/curriculum/white/numbers/scenario.json';

import whiteBodyLexicon from '../../content/curriculum/white/body/lexicon.json';
import whiteBodyExercises from '../../content/curriculum/white/body/exercises.json';
import whiteBodyStory from '../../content/curriculum/white/body/story.json';
import whiteBodyScenario from '../../content/curriculum/white/body/scenario.json';

import whiteActionsLexicon from '../../content/curriculum/white/actions/lexicon.json';
import whiteActionsExercises from '../../content/curriculum/white/actions/exercises.json';
import whiteActionsStory from '../../content/curriculum/white/actions/story.json';
import whiteActionsScenario from '../../content/curriculum/white/actions/scenario.json';

import whiteCommunicationLexicon from '../../content/curriculum/white/communication/lexicon.json';
import whiteCommunicationExercises from '../../content/curriculum/white/communication/exercises.json';
import whiteCommunicationStory from '../../content/curriculum/white/communication/story.json';
import whiteCommunicationScenario from '../../content/curriculum/white/communication/scenario.json';

import whiteSoundsLexicon from '../../content/curriculum/white/sounds/lexicon.json';
import whiteSoundsExercises from '../../content/curriculum/white/sounds/exercises.json';
import whiteSoundsStory from '../../content/curriculum/white/sounds/story.json';
import whiteSoundsScenario from '../../content/curriculum/white/sounds/scenario.json';

import whiteGrammarLexicon from '../../content/curriculum/white/grammar/lexicon.json';
import whiteGrammarExercises from '../../content/curriculum/white/grammar/exercises.json';
import whiteGrammarStory from '../../content/curriculum/white/grammar/story.json';
import whiteGrammarScenario from '../../content/curriculum/white/grammar/scenario.json';

import whiteQuestionsLexicon from '../../content/curriculum/white/questions/lexicon.json';
import whiteQuestionsExercises from '../../content/curriculum/white/questions/exercises.json';
import whiteQuestionsStory from '../../content/curriculum/white/questions/story.json';
import whiteQuestionsScenario from '../../content/curriculum/white/questions/scenario.json';

import whiteTimeLexicon from '../../content/curriculum/white/time/lexicon.json';
import whiteTimeExercises from '../../content/curriculum/white/time/exercises.json';
import whiteTimeStory from '../../content/curriculum/white/time/story.json';
import whiteTimeScenario from '../../content/curriculum/white/time/scenario.json';

import whiteAcademyLexicon from '../../content/curriculum/white/academy/lexicon.json';
import whiteAcademyExercises from '../../content/curriculum/white/academy/exercises.json';
import whiteAcademyStory from '../../content/curriculum/white/academy/story.json';
import whiteAcademyScenario from '../../content/curriculum/white/academy/scenario.json';

import whiteBasicsLexicon from '../../content/curriculum/white/basics/lexicon.json';
import whiteBasicsExercises from '../../content/curriculum/white/basics/exercises.json';
import whiteBasicsStory from '../../content/curriculum/white/basics/story.json';
import whiteBasicsScenario from '../../content/curriculum/white/basics/scenario.json';

export type ItemAnnotation = z.infer<typeof AnnotationSchema>;

export interface ContentPack {
  id: string;
  /** New words, with IDs not used anywhere else. */
  items: LexicalItem[];
  /** Extra metadata for existing words; their text and ID never change. */
  annotations: ItemAnnotation[];
  exercises: Exercise[];
  stories: Story[];
  scenarios: Scenario[];
}

function loadPack(
  id: string,
  folder: string,
  files: { lexicon: unknown; exercises: unknown; story: unknown; scenario: unknown }
): ContentPack {
  const lexicon = parseContentFile(LexiconFileSchema, files.lexicon, `${folder}/lexicon.json`);
  return {
    id,
    items: lexicon.items as LexicalItem[],
    annotations: lexicon.annotations,
    exercises: parseContentFile(ExercisesFileSchema, files.exercises, `${folder}/exercises.json`) as Exercise[],
    stories: [parseContentFile(StoryFileSchema, files.story, `${folder}/story.json`) as Story],
    scenarios: [parseContentFile(ScenarioFileSchema, files.scenario, `${folder}/scenario.json`) as Scenario],
  };
}

export const CONTENT_PACKS: ContentPack[] = [
  loadPack('white-first-class', 'white/first-class', {
    lexicon: whiteFirstClassLexicon,
    exercises: whiteFirstClassExercises,
    story: whiteFirstClassStory,
    scenario: whiteFirstClassScenario,
  }),
  loadPack('white-greetings', 'white/greetings', {
    lexicon: whiteGreetingsLexicon,
    exercises: whiteGreetingsExercises,
    story: whiteGreetingsStory,
    scenario: whiteGreetingsScenario,
  }),
  loadPack('white-numbers', 'white/numbers', {
    lexicon: whiteNumbersLexicon,
    exercises: whiteNumbersExercises,
    story: whiteNumbersStory,
    scenario: whiteNumbersScenario,
  }),
  loadPack('white-body', 'white/body', {
    lexicon: whiteBodyLexicon,
    exercises: whiteBodyExercises,
    story: whiteBodyStory,
    scenario: whiteBodyScenario,
  }),
  loadPack('white-actions', 'white/actions', {
    lexicon: whiteActionsLexicon,
    exercises: whiteActionsExercises,
    story: whiteActionsStory,
    scenario: whiteActionsScenario,
  }),
  loadPack('white-communication', 'white/communication', {
    lexicon: whiteCommunicationLexicon,
    exercises: whiteCommunicationExercises,
    story: whiteCommunicationStory,
    scenario: whiteCommunicationScenario,
  }),
  loadPack('white-sounds', 'white/sounds', {
    lexicon: whiteSoundsLexicon,
    exercises: whiteSoundsExercises,
    story: whiteSoundsStory,
    scenario: whiteSoundsScenario,
  }),
  loadPack('white-grammar', 'white/grammar', {
    lexicon: whiteGrammarLexicon,
    exercises: whiteGrammarExercises,
    story: whiteGrammarStory,
    scenario: whiteGrammarScenario,
  }),
  loadPack('white-questions', 'white/questions', {
    lexicon: whiteQuestionsLexicon,
    exercises: whiteQuestionsExercises,
    story: whiteQuestionsStory,
    scenario: whiteQuestionsScenario,
  }),
  loadPack('white-time', 'white/time', {
    lexicon: whiteTimeLexicon,
    exercises: whiteTimeExercises,
    story: whiteTimeStory,
    scenario: whiteTimeScenario,
  }),
  loadPack('white-academy', 'white/academy', {
    lexicon: whiteAcademyLexicon,
    exercises: whiteAcademyExercises,
    story: whiteAcademyStory,
    scenario: whiteAcademyScenario,
  }),
  loadPack('white-basics', 'white/basics', {
    lexicon: whiteBasicsLexicon,
    exercises: whiteBasicsExercises,
    story: whiteBasicsStory,
    scenario: whiteBasicsScenario,
  }),
];

/**
 * The registry entries a pack adds: its new words, existing words with the
 * pack's annotations applied, and its exercises, stories and scenarios.
 * Throws, naming the pack, if a new word's ID is taken or an annotation
 * points at a word that does not exist.
 */
export function buildPackEntries(
  pack: ContentPack,
  getExisting: (id: string) => LexicalItem | undefined
): Pick<ContentPack, 'items' | 'exercises' | 'stories' | 'scenarios'> {
  for (const item of pack.items) {
    if (getExisting(item.id)) {
      throw new Error(`Content pack ${pack.id}: new word ${item.id} uses an ID that already exists.`);
    }
  }

  const annotated = pack.annotations.map((annotation) => {
    const existing = getExisting(annotation.id);
    if (!existing) {
      throw new Error(`Content pack ${pack.id}: annotation for unknown word ${annotation.id}.`);
    }
    return {
      ...existing,
      ...(annotation.cefr !== undefined && { cefr: annotation.cefr }),
      ...(annotation.reviewable !== undefined && { reviewable: annotation.reviewable }),
      ...(annotation.review !== undefined && { review: annotation.review }),
      ...(annotation.support !== undefined && { support: { ...existing.support, ...annotation.support } }),
    };
  });

  return {
    items: [...pack.items, ...annotated],
    exercises: pack.exercises,
    stories: pack.stories,
    scenarios: pack.scenarios,
  };
}
