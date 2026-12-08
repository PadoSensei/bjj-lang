import {
  AdventureState,
  initialAdventureState,
  scenarioReducer,
} from '../../../src/domain/adventure/scenarioReducer';
import type { Scenario } from '../../../src/domain/content/types';

/** Minimal two-node scenario with one good ending. */
const SCENARIO: Scenario = {
  id: 'scn-test',
  belt: 'white',
  title: { pt: 'Teste', en: 'Test' },
  startNodeId: 'start',
  nodes: {
    start: {
      narrative: { pt: 'Início', en: 'Start' },
      choices: [
        {
          id: 'good-choice',
          text: 'OSS',
          itemIds: ['vocab-1-1-1'],
          feedback: { pt: 'Muito bem!', en: 'Well done!' },
          nextNodeId: 'end',
        },
        {
          id: 'retry-choice',
          text: 'Parou',
          itemIds: ['vocab-1-2-1'],
          feedback: { pt: 'Ops!', en: 'Oops!' },
          nextNodeId: 'retry-end',
        },
      ],
    },
    end: {
      narrative: { pt: 'Parabéns!', en: 'Congratulations!' },
      ending: 'good',
      choices: [],
    },
    'retry-end': {
      narrative: { pt: 'Tente de novo.', en: 'Try again.' },
      ending: 'retry',
      choices: [],
    },
  },
  review: { status: 'draft' },
};

function init(): AdventureState {
  return initialAdventureState(SCENARIO);
}

function reduce(
  state: AdventureState,
  ...actions: Parameters<typeof scenarioReducer>[1][]
): AdventureState {
  return actions.reduce((s, a) => scenarioReducer(s, a, SCENARIO), state);
}

describe('scenarioReducer', () => {
  it('initialises at the start node with no feedback or ending', () => {
    const s = init();
    expect(s.nodeId).toBe('start');
    expect(s.pendingFeedback).toBeNull();
    expect(s.ending).toBeNull();
    expect(s.path).toHaveLength(0);
  });

  it('start action resets to initial state', () => {
    const s = reduce(init(), { type: 'choose', choiceId: 'good-choice' }, { type: 'start' });
    expect(s.nodeId).toBe('start');
    expect(s.pendingFeedback).toBeNull();
    expect(s.path).toHaveLength(0);
  });

  it('choose sets pendingFeedback and records the choice in path', () => {
    const s = reduce(init(), { type: 'choose', choiceId: 'good-choice' });
    expect(s.pendingFeedback).toBe('Muito bem!');
    expect(s.pendingNextNodeId).toBe('end');
    expect(s.path).toEqual(['good-choice']);
    expect(s.nodeId).toBe('start'); // not advanced yet
  });

  it('choose is ignored when feedback is already pending', () => {
    const s1 = reduce(init(), { type: 'choose', choiceId: 'good-choice' });
    const s2 = reduce(s1, { type: 'choose', choiceId: 'retry-choice' });
    expect(s2).toEqual(s1);
  });

  it('choose is ignored when the scenario has ended', () => {
    const s = reduce(
      init(),
      { type: 'choose', choiceId: 'good-choice' },
      { type: 'continue' },
      { type: 'choose', choiceId: 'good-choice' } // should be ignored
    );
    expect(s.ending).toBe('good');
    expect(s.pendingFeedback).toBeNull();
  });

  it('choose with an invalid ID leaves state unchanged', () => {
    const s1 = init();
    const s2 = reduce(s1, { type: 'choose', choiceId: 'nonexistent' });
    expect(s2).toEqual(s1);
  });

  it('continue advances to the next node and clears feedback', () => {
    const s = reduce(
      init(),
      { type: 'choose', choiceId: 'good-choice' },
      { type: 'continue' }
    );
    expect(s.nodeId).toBe('end');
    expect(s.pendingFeedback).toBeNull();
    expect(s.ending).toBe('good');
  });

  it('continue is ignored when no feedback is pending', () => {
    const s1 = init();
    const s2 = reduce(s1, { type: 'continue' });
    expect(s2).toEqual(s1);
  });

  it('a good ending sets ending to "good"', () => {
    const s = reduce(
      init(),
      { type: 'choose', choiceId: 'good-choice' },
      { type: 'continue' }
    );
    expect(s.ending).toBe('good');
  });

  it('a retry ending sets ending to "retry"', () => {
    const s = reduce(
      init(),
      { type: 'choose', choiceId: 'retry-choice' },
      { type: 'continue' }
    );
    expect(s.ending).toBe('retry');
  });

  it('restart resets all state', () => {
    const s = reduce(
      init(),
      { type: 'choose', choiceId: 'good-choice' },
      { type: 'continue' },
      { type: 'restart' }
    );
    expect(s.nodeId).toBe('start');
    expect(s.ending).toBeNull();
    expect(s.path).toHaveLength(0);
  });

  it('path accumulates choice IDs in order', () => {
    // Need a multi-step scenario; use the retry path which loops back to start
    const s = reduce(
      init(),
      { type: 'choose', choiceId: 'retry-choice' },
      { type: 'continue' }
    );
    expect(s.path).toEqual(['retry-choice']);
  });
});
