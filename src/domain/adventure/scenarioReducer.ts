/**
 * Pure state machine for the Choose Your Own Adventure mode (#44).
 *
 * State
 * -----
 *   nodeId          – which node the learner is reading now
 *   pendingFeedback – Portuguese feedback string shown after a choice,
 *                     cleared when the learner presses "Continuar"
 *   path            – ordered list of choice IDs taken (for analysis)
 *   ending          – set once the learner reaches a terminal node
 *
 * Actions
 * -------
 *   start    – move to the scenario's start node
 *   choose   – pick a choice by ID; sets pendingFeedback and queues the next node
 *   continue – dismiss pending feedback, advance to the queued node
 *   restart  – reset to the start node, clearing path and ending
 */
import type { Scenario } from '../content/types';

export interface AdventureState {
  nodeId: string;
  pendingFeedback: string | null;
  /** Next node to go to after the learner dismisses feedback. */
  pendingNextNodeId: string | null;
  path: string[];
  ending: 'good' | 'retry' | null;
}

export type AdventureAction =
  | { type: 'start' }
  | { type: 'choose'; choiceId: string }
  | { type: 'continue' }
  | { type: 'restart' };

export function initialAdventureState(scenario: Scenario): AdventureState {
  return {
    nodeId: scenario.startNodeId,
    pendingFeedback: null,
    pendingNextNodeId: null,
    path: [],
    ending: null,
  };
}

export function scenarioReducer(
  state: AdventureState,
  action: AdventureAction,
  scenario: Scenario
): AdventureState {
  switch (action.type) {
    case 'start': {
      return { ...initialAdventureState(scenario) };
    }

    case 'choose': {
      // Cannot choose when feedback is pending or the scenario has ended
      if (state.pendingFeedback !== null || state.ending !== null) {
        return state;
      }
      const node = scenario.nodes[state.nodeId];
      if (!node) return state;
      const choice = node.choices.find((c) => c.id === action.choiceId);
      if (!choice) return state; // invalid choice ID – leave unchanged

      return {
        ...state,
        pendingFeedback: choice.feedback.pt,
        pendingNextNodeId: choice.nextNodeId,
        path: [...state.path, action.choiceId],
      };
    }

    case 'continue': {
      if (state.pendingFeedback === null || state.pendingNextNodeId === null) {
        return state;
      }
      const nextNodeId = state.pendingNextNodeId;
      const nextNode = scenario.nodes[nextNodeId];
      const ending = nextNode?.ending ?? null;
      return {
        ...state,
        nodeId: nextNodeId,
        pendingFeedback: null,
        pendingNextNodeId: null,
        ending,
      };
    }

    case 'restart': {
      return { ...initialAdventureState(scenario) };
    }

    default:
      return state;
  }
}
