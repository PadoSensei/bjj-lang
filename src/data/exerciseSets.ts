/**
 * Static exercise sets for the Games mode (#43).
 * Content is seeded from the White Belt "My first class" vocabulary pack.
 */
import type { ExerciseSet } from '../types/games';

export const EXERCISE_SETS: Record<string, ExerciseSet> = {
  'games-white-belt-1': {
    id: 'games-white-belt-1',
    title: { pt: 'Frases do tatame', en: 'Mat phrases' },
    exercises: [
      {
        id: 'sb-wb-1',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como você cumprimenta seu professor?',
          en: 'How do you greet your instructor?',
        },
        answerTiles: ['OSS', 'Sensei'],
        itemIds: ['vocab-1-1-1', 'vocab-1-1-2'],
      },
      {
        id: 'sb-wb-2',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como você sinaliza que está desistindo?',
          en: 'How do you signal submission?',
        },
        answerTiles: ['Eu', 'bato'],
        itemIds: ['vocab-1-2-3'],
      },
      {
        id: 'sb-wb-3',
        type: 'sentence-builder',
        prompt: {
          pt: 'O que você diz quando entende uma instrução?',
          en: 'What do you say when you understand an instruction?',
        },
        answerTiles: ['Entendi,', 'Sensei'],
        itemIds: ['vocab-1-3-9'],
      },
      {
        id: 'sb-wb-4',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como você conta de um a três?',
          en: 'How do you count from one to three?',
        },
        answerTiles: ['Um,', 'dois,', 'três'],
        itemIds: ['vocab-1-3-1', 'vocab-1-3-2', 'vocab-1-3-3'],
      },
      {
        id: 'sb-wb-5',
        type: 'sentence-builder',
        prompt: {
          pt: 'O que o professor diz para parar o treino?',
          en: 'What does the instructor say to stop training?',
        },
        answerTiles: ['Parou!'],
        itemIds: ['vocab-1-2-1'],
      },
    ],
  },
};
