/**
 * Adventure mode hook (#44).
 *
 * Wraps scenarioReducer with:
 *   - resume from stored progress (via adventureProgressStorage)
 *   - encounter recording on choose (via CourseContext.recordEncounter)
 *   - progress persistence on advance/restart
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { getScenario } from '../../content/registry';
import {
  AdventureState,
  AdventureAction,
  initialAdventureState,
  scenarioReducer,
} from '../../domain/adventure/scenarioReducer';
import { adventureProgressStorage } from '../../services/storage/adventureProgressStorage';
import type { Scenario } from '../../domain/content/types';
import type { AdventureProgressMap } from '../../types/adventure';

export interface UseAdventureReturn {
  scenario: Scenario | undefined;
  /** False until stored progress has loaded. */
  isReady: boolean;
  state: AdventureState;
  choose: (choiceId: string) => void;
  advance: () => void;
  restart: () => void;
}

export function useAdventure(scenarioId: string | undefined): UseAdventureReturn {
  const { recordEncounter, isLoadingProgress } = useCourse();
  const scenario = scenarioId ? getScenario(scenarioId) : undefined;

  // We manage state manually (not useReducer) so we can patch it after resume.
  const [adventureState, setAdventureState] = useState<AdventureState>(() =>
    scenario ? initialAdventureState(scenario) : {
      nodeId: '',
      pendingFeedback: null,
      pendingNextNodeId: null,
      path: [],
      ending: null,
    }
  );

  const [isReady, setIsReady] = useState(false);
  const progressRef = useRef<AdventureProgressMap>({});

  // Reset if the scenario changes
  useEffect(() => {
    if (scenario) {
      setAdventureState(initialAdventureState(scenario));
      setIsReady(false);
    }
  }, [scenario?.id]);

  // Load stored progress once the course context has hydrated
  useEffect(() => {
    if (isLoadingProgress || !scenario || isReady) return;
    adventureProgressStorage.loadAdventureProgress().then((stored) => {
      progressRef.current = stored;
      const saved = stored[scenario.id];
      if (saved?.lastNodeId && scenario.nodes[saved.lastNodeId]) {
        // Resume at the saved node, keeping a clean path/ending
        setAdventureState({
          nodeId: saved.lastNodeId,
          pendingFeedback: null,
          pendingNextNodeId: null,
          path: [],
          ending: scenario.nodes[saved.lastNodeId]?.ending ?? null,
        });
      }
      setIsReady(true);
    });
  }, [isLoadingProgress, scenario, isReady]);

  const dispatch = useCallback(
    (action: AdventureAction) => {
      if (!scenario) return;
      setAdventureState((prev) => scenarioReducer(prev, action, scenario));
    },
    [scenario]
  );

  const saveProgress = useCallback(
    (state: AdventureState) => {
      if (!scenario) return;
      const existing = progressRef.current[scenario.id];
      const endingsReached: Array<'good' | 'retry'> = state.ending
        ? [...(existing?.endingsReached ?? []), state.ending].filter(
            (v, i, a) => a.indexOf(v) === i
          )
        : existing?.endingsReached ?? [];
      const updated: AdventureProgressMap = {
        ...progressRef.current,
        [scenario.id]: {
          lastNodeId: state.nodeId,
          endingsReached,
          completed: endingsReached.includes('good'),
          updatedAt: Date.now(),
        },
      };
      progressRef.current = updated;
      adventureProgressStorage.saveAdventureProgress(updated).catch((e) =>
        console.warn('Failed to save adventure progress:', e)
      );
    },
    [scenario]
  );

  const choose = useCallback(
    (choiceId: string) => {
      if (!scenario) return;
      const node = scenario.nodes[adventureState.nodeId];
      const choice = node?.choices.find((c) => c.id === choiceId);
      if (!choice) return;

      choice.itemIds.forEach((itemId) => {
        recordEncounter(itemId, 'adventure', scenario.id).catch((e) =>
          console.warn('Failed to record encounter:', e)
        );
      });

      dispatch({ type: 'choose', choiceId });
    },
    [scenario, adventureState.nodeId, dispatch, recordEncounter]
  );

  const advance = useCallback(() => {
    if (!scenario) return;
    setAdventureState((prev) => {
      const next = scenarioReducer(prev, { type: 'continue' }, scenario);
      saveProgress(next);
      return next;
    });
  }, [scenario, saveProgress]);

  const restart = useCallback(() => {
    if (!scenario) return;
    const fresh = initialAdventureState(scenario);
    setAdventureState(fresh);
    saveProgress(fresh);
  }, [scenario, saveProgress]);

  return {
    scenario,
    isReady,
    state: adventureState,
    choose,
    advance,
    restart,
  };
}
