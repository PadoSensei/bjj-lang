/**
 * Learner interface text in Brazilian Portuguese (ADR-009: the White Belt UI is Portuguese).
 *
 * Every visible label and accessibility label on a learner screen comes from here,
 * so wording is reviewed in one place and a missing key is a type error.
 * Learning content (the English words and prompts being practised) does not belong here:
 * it lives in the curriculum JSON. The `/curriculum` editor page stays English.
 */

import type { EncounterSource } from '../types/encounter';

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const pt = {
  /** Navigation header titles (app/_layout.tsx). */
  nav: {
    selectDirection: 'Escolher baralho',
    lesson: 'Aula',
    review: 'Revisão',
    history: 'Histórico',
    reader: 'Leitura',
  },

  common: {
    continue: 'Continuar',
    showAnswer: 'Mostrar resposta',
    returnToCourse: 'Voltar ao curso',
    needsPractice: 'Preciso praticar',
    recallHint: 'Tente lembrar a tradução de cabeça ou em voz alta.',
    closeA11y: 'Fechar e voltar ao curso',
  },

  decks: {
    dueCountLabel: 'para revisar',
    attemptsCountLabel: 'tentativas',
  },

  checkpoint: {
    sectionTitle: 'Pontos de controle',
    sectionIntro: 'Uma pergunta para cada objetivo do nível. Veja o que já está firme.',
    levelName: { 'pre-A1': 'Pré-A1', A1: 'A1' } as Record<string, string>,
    start: (level: string) => `Ponto de controle ${level}`,
    title: (level: string) => `Ponto de controle ${level}`,
    notFoundTitle: 'Ponto de controle não encontrado',
    notFoundBody: (level: string) => `O nível "${level}" não existe.`,
    resultBadge: 'Resultado',
    score: (correct: number, total: number) => `${correct} de ${total} corretas`,
    solid: '✓ Firme',
    practice: '✕ Precisa praticar',
    untestedTitle: 'Ainda sem pergunta',
    untestedBody: 'Estes objetivos ainda não têm pergunta de múltipla escolha.',
    adviceAll: 'Tudo firme neste nível. Bom trabalho!',
    advice: 'Volte à trilha e pratique os objetivos marcados, depois refaça o ponto de controle.',
    retry: 'Refazer',
    empty: 'Este nível ainda não tem perguntas.',
  },
  review: {
    title: 'Revisão de vocabulário',
    progress: (current: number, total: number) => `Cartão ${current} de ${total}`,
    queue: 'Fila de revisão',
    loading: 'Carregando sua revisão…',
    badge: 'Vocabulário',
    answerLabel: 'Tradução',
    pronunciation: 'Pronúncia:',
    explanation: 'Explicação:',
    didYouRemember: 'Você lembrou?',
    remembered: 'Lembrei',
    recordedRemembered: '✓ Registrado: Lembrei (próxima revisão amanhã)',
    recordedNeedsPractice: '⚡ Registrado: Preciso praticar (volta para a fila)',
    sources: {
      reader: 'Leitura',
      game: 'Jogo',
      adventure: 'Aventura',
      lesson: 'Aula',
    } satisfies Record<EncounterSource, string>,
    complete: {
      title: 'Sessão concluída!',
      body: (n: number) =>
        `Muito bem! Você revisou ${n} ${plural(n, 'cartão', 'cartões')}. Revisar sempre é o segredo para dominar o vocabulário do Jiu-Jitsu.`,
    },
    empty: {
      title: 'Tudo em dia!',
      body: 'Você já revisou todos os cartões deste baralho por enquanto.',
      noneScheduled: 'Ainda não há revisões agendadas. Complete mais aulas para liberar cartões!',
      readyNow: 'Sua próxima revisão já está pronta!',
      inMinutes: (n: number) => `Próxima revisão em ~${n} ${plural(n, 'minuto', 'minutos')}.`,
      inHours: (n: number) => `Próxima revisão em ~${n} ${plural(n, 'hora', 'horas')}.`,
      onDate: (date: string) => `Próxima revisão agendada para ${date}.`,
    },
  },

  history: {
    title: 'Histórico de revisões',
    attempts: (n: number) => `${n} ${plural(n, 'tentativa', 'tentativas')}`,
    loading: 'Carregando histórico…',
    errorTitle: 'Erro ao carregar',
    errorBody: 'Não foi possível carregar o histórico agora.',
    emptyTitle: 'Nenhuma revisão ainda',
    emptyBody: 'Suas revisões deste baralho vão aparecer aqui.',
    unknownTerm: 'Termo desconhecido',
    missingReference: 'Palavra não encontrada',
    remembered: 'Lembrei',
  },

  lesson: {
    progressExercise: (current: number, total: number) => `Exercício ${current} de ${total}`,
    progressVocabulary: 'Vocabulário',
    progressComplete: 'Aula concluída',
    objective: 'Objetivo da aula',
    keyVocabulary: (n: number) => `Vocabulário-chave (${n})`,
    startExercises: 'Começar exercícios',
    multipleChoice: {
      badge: 'Múltipla escolha',
      optionA11y: (n: number, text: string) => `Opção ${n}: ${text}`,
      optionCorrect: '✓ Correta',
      optionIncorrect: '✕ Incorreta',
      feedbackCorrect: '✓ Correto!',
      feedbackIncorrect: '✕ Incorreto',
      correctAnswer: (answer: string) => `Resposta correta: ${answer}`,
      check: 'Verificar resposta',
    },
    recall: {
      badge: 'Lembrar a tradução',
      answerLabel: 'Tradução:',
      howWasIt: 'Você lembrou bem?',
      gotIt: 'Acertei',
      recordedGotIt: 'Registrado: ✓ Acertei',
      recordedNeedsPractice: 'Registrado: ⚡ Preciso praticar',
    },
    complete: {
      badge: 'Aula concluída!',
      subtitle: 'Muito bem! Você terminou esta aula de vocabulário de BJJ.',
      fraction: (correct: number, total: number) => `${correct} / ${total} ${plural(correct, 'correta', 'corretas')}`,
      gradedLabel: 'Múltipla escolha (corrigida):',
      recallLabel: 'Tradução (autoavaliação):',
      retry: 'Repetir aula',
    },
    notFound: {
      badge: 'Aula não encontrada',
      title: 'Aula desconhecida',
      body: (lessonId?: string) =>
        lessonId
          ? `A aula "${lessonId}" não foi encontrada ou não está disponível.`
          : 'Esta aula não foi encontrada ou não está disponível.',
    },
  },

  reader: {
    loading: 'Carregando a história…',
    page: (current: number, total: number) => `Página ${current} de ${total}`,
    tapHint: 'Toque nas palavras sublinhadas para ver o significado.',
    tokenA11y: (word: string) => `${word}, toque para ver o significado`,
    showTranslation: 'Ver tradução',
    hideTranslation: 'Esconder tradução',
    previous: 'Anterior',
    next: 'Próxima',
    finish: 'Concluir leitura',
    gloss: {
      meaningLabel: 'Significado:',
      close: 'Fechar',
      closeA11y: 'Fechar o significado',
    },
    complete: {
      badge: 'Leitura concluída!',
      body: 'Muito bem! As palavras que você tocou agora estão nos seus cartões de revisão.',
      readAgain: 'Ler de novo',
    },
    notFound: {
      badge: 'História não encontrada',
      title: 'História desconhecida',
      body: (storyId?: string) =>
        storyId
          ? `A história "${storyId}" não foi encontrada ou não está disponível.`
          : 'Esta história não foi encontrada ou não está disponível.',
    },
  },

  vocabulary: {
    contextLabel: 'Contexto no BJJ:',
    exampleLabel: 'Exemplo:',
  },

  hub: {
    title: 'BJJ_Lang',
    beltLabel: 'Faixa Branca',
    modesTitle: 'Modos',
    lessonsTitle: 'Aulas',
    pathTitle: 'Trilha da Faixa Branca',
    packs: {
      'white-first-class': {
        title: 'Minha primeira aula',
        description: 'Professor, parceiro e o seu nome.',
      },
      'white-greetings': {
        title: 'Cumprimentos',
        description: 'Olá, obrigado, por favor e tchau.',
      },
      'white-numbers': {
        title: 'Números e tempo',
        description: 'Conte até dez e ouça "Time!".',
      },
      'white-body': {
        title: 'Corpo',
        description: 'Braço, perna, mão, costas, pescoço e quadril.',
      },
      'white-actions': {
        title: 'Ações e posições',
        description: 'Respirar, empurrar, puxar, guarda e montada.',
      },
      'white-communication': {
        title: 'Comunicação',
        description: 'Diga quando você não entende ou sente dor.',
      },
    },
    packProgress: (seen: number, total: number) => `${seen} de ${total} termos vistos`,
    packStart: 'Começar',
    packReview: 'Revisar',
    packPractice: 'Praticar',
    packAdventure: 'Aventura',
    packDone: 'Pacote concluído',
    packA11y: (title: string, seen: number, total: number) =>
      `${title}: ${seen} de ${total} termos vistos`,
    tiles: {
      reader: { label: 'Ler', description: 'Leia histórias do tatame' },
      games: { label: 'Praticar', description: 'Construa frases do BJJ' },
      adventure: { label: 'Aventura', description: 'Escolha seu caminho' },
      review: { label: 'Revisar', description: 'Revise seu vocabulário' },
    },
    tileA11y: (label: string, status: string) => `${label}: ${status}`,
    lessonStart: 'Começar',
    lessonReview: 'Revisar',
    lessonCompleted: 'Concluída',
    lessonNotCompleted: 'Não concluída',
    lessonMeta: (minutes: number, concepts: number) =>
      `${minutes} min · ${concepts} termos`,
    lessonsCount: (n: number) => `${n} aula${n === 1 ? '' : 's'}`,
  },

  selectDirection: {
    title: 'Escolha o baralho',
    description: 'Escolha como você quer praticar: do português para o inglês ou do inglês para o português.',
    ptToEnTitle: 'Português ➔ English',
    ptToEnDescription: 'Aprenda termos e expressões de Jiu-Jitsu em inglês para treinar fora do Brasil.',
    ptToEnA11y: 'Português para inglês',
    enToPtTitle: 'English ➔ Português',
    enToPtDescription: 'Veja o termo em inglês e lembre o significado em português.',
    enToPtA11y: 'Inglês para português',
    active: 'Ativo',
    select: 'Selecionar',
    selectA11y: (option: string) => `Selecionar ${option}`,
  },
} as const;

export type PtStrings = typeof pt;
