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
  'games-white-greetings': {
    id: 'games-white-greetings',
    title: { pt: 'Cumprimentos', en: 'Greetings' },
    exercises: [
      {
        id: 'sb-greet-1',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como você cumprimenta o professor em inglês?',
          en: 'How do you greet the teacher in English?',
        },
        answerTiles: ['Hello,', 'teacher!'],
        itemIds: ['vocab-white-hello', 'vocab-white-teacher'],
      },
      {
        id: 'mp-greet-1',
        type: 'matching-pairs',
        prompt: {
          pt: 'Ligue cada palavra à sua tradução.',
          en: 'Match each word to its translation.',
        },
        pairs: [
          { left: 'Hello', right: 'Olá' },
          { left: 'Please', right: 'Por favor' },
          { left: 'Student', right: 'Aluno' },
          { left: 'Good', right: 'Bom' },
          { left: 'Go', right: 'Vai' },
          { left: 'Goodbye', right: 'Tchau' },
        ],
        itemIds: [
          'vocab-white-hello',
          'vocab-white-please',
          'vocab-white-student',
          'vocab-white-good',
          'vocab-white-go',
          'vocab-white-goodbye',
        ],
      },
    ],
  },
};
