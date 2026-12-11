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
        answerTiles: ['OSS', 'Professor'],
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
        answerTiles: ['Entendi,', 'Professor'],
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
      {
        id: 'mp-wb-1',
        type: 'matching-pairs',
        prompt: {
          pt: 'Ligue cada palavra à sua tradução.',
          en: 'Match each word to its translation.',
        },
        pairs: [
          { left: 'Teacher', right: 'Professor' },
          { left: 'Partner', right: 'Parceiro' },
          { left: 'My name is', right: 'Meu nome é' },
          { left: 'Again', right: 'De novo' },
        ],
        itemIds: ['vocab-white-teacher', 'vocab-white-partner', 'vocab-white-my-name-is', 'vocab-white-again'],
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
  'games-white-numbers': {
    id: 'games-white-numbers',
    title: { pt: 'Números e tempo', en: 'Numbers and time' },
    exercises: [
      {
        id: 'sb-numbers-1',
        type: 'sentence-builder',
        prompt: {
          pt: 'Conte de seis a dez em inglês.',
          en: 'Count from six to ten in English.',
        },
        answerTiles: ['Six,', 'seven,', 'eight,', 'nine,', 'ten'],
        itemIds: [
          'vocab-white-six',
          'vocab-white-seven',
          'vocab-white-eight',
          'vocab-white-nine',
          'vocab-white-ten',
        ],
      },
      {
        id: 'mp-numbers-1',
        type: 'matching-pairs',
        prompt: {
          pt: 'Ligue cada palavra à sua tradução.',
          en: 'Match each word to its translation.',
        },
        pairs: [
          { left: 'Six', right: 'Seis' },
          { left: 'Seven', right: 'Sete' },
          { left: 'Eight', right: 'Oito' },
          { left: 'Nine', right: 'Nove' },
          { left: 'Ten', right: 'Dez' },
          { left: 'Start', right: 'Começar' },
          { left: 'Finish', right: 'Terminar' },
          { left: 'Time', right: 'Tempo' },
        ],
        itemIds: [
          'vocab-white-six',
          'vocab-white-seven',
          'vocab-white-eight',
          'vocab-white-nine',
          'vocab-white-ten',
          'vocab-white-start',
          'vocab-white-finish',
          'vocab-white-time',
        ],
      },
    ],
  },
  'games-white-body': {
    id: 'games-white-body',
    title: { pt: 'Corpo', en: 'Body' },
    exercises: [
      {
        id: 'sb-body-1',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como se diz "Cuidado com o pescoço" em inglês?',
          en: 'How do you say "Careful with the neck" in English?',
        },
        answerTiles: ['Careful', 'with', 'the', 'neck'],
        itemIds: ['vocab-white-neck'],
      },
      {
        id: 'mp-body-1',
        type: 'matching-pairs',
        prompt: {
          pt: 'Ligue cada palavra à sua tradução.',
          en: 'Match each word to its translation.',
        },
        pairs: [
          { left: 'Arm', right: 'Braço' },
          { left: 'Leg', right: 'Perna' },
          { left: 'Hand', right: 'Mão' },
          { left: 'Back', right: 'Costas' },
          { left: 'Neck', right: 'Pescoço' },
          { left: 'Hip', right: 'Quadril' },
        ],
        itemIds: [
          'vocab-white-arm',
          'vocab-white-leg',
          'vocab-white-hand',
          'vocab-white-back',
          'vocab-white-neck',
          'vocab-white-hip',
        ],
      },
    ],
  },
  'games-white-actions': {
    id: 'games-white-actions',
    title: { pt: 'Ações e posições', en: 'Actions and positions' },
    exercises: [
      {
        id: 'sb-actions-1',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como se diz "Empurre e puxe" em inglês?',
          en: 'How do you say "Empurre e puxe" in English?',
        },
        answerTiles: ['Push', 'and', 'pull'],
        itemIds: ['vocab-white-push', 'vocab-white-pull'],
      },
      {
        id: 'mp-actions-1',
        type: 'matching-pairs',
        prompt: {
          pt: 'Ligue cada palavra à sua tradução.',
          en: 'Match each word to its translation.',
        },
        pairs: [
          { left: 'Breathe', right: 'Respirar' },
          { left: 'Push', right: 'Empurrar' },
          { left: 'Pull', right: 'Puxar' },
          { left: 'Hold', right: 'Segurar' },
          { left: 'Move', right: 'Mexer' },
          { left: 'Guard', right: 'Guarda' },
          { left: 'Mount', right: 'Montada' },
          { left: 'Side control', right: 'Cem quilos' },
        ],
        itemIds: [
          'vocab-white-breathe',
          'vocab-white-push',
          'vocab-white-pull',
          'vocab-white-hold',
          'vocab-white-move',
          'vocab-white-guard',
          'vocab-white-mount',
          'vocab-white-side-control',
        ],
      },
    ],
  },
  'games-white-communication': {
    id: 'games-white-communication',
    title: { pt: 'Comunicação', en: 'Communication' },
    exercises: [
      {
        id: 'sb-communication-1',
        type: 'sentence-builder',
        prompt: {
          pt: 'Como se diz "Eu estou cansado" em inglês?',
          en: 'How do you say "Eu estou cansado" in English?',
        },
        answerTiles: ['I', 'am', 'tired'],
        itemIds: ['vocab-white-tired'],
      },
      {
        id: 'mp-communication-1',
        type: 'matching-pairs',
        prompt: {
          pt: 'Ligue cada frase à sua tradução.',
          en: 'Match each phrase to its translation.',
        },
        pairs: [
          { left: 'I don\'t understand', right: 'Não entendo' },
          { left: 'Help', right: 'Ajuda' },
          { left: 'Wait', right: 'Espera' },
          { left: 'Tired', right: 'Cansado' },
          { left: 'OK', right: 'Tudo bem' },
          { left: 'It hurts', right: 'Dói' },
          { left: 'You', right: 'Você' },
          { left: 'We', right: 'Nós' },
        ],
        itemIds: [
          'vocab-white-i-dont-understand',
          'vocab-white-help',
          'vocab-white-wait',
          'vocab-white-tired',
          'vocab-white-ok',
          'vocab-white-it-hurts',
          'vocab-white-you',
          'vocab-white-we',
        ],
      },
    ],
  },
};
