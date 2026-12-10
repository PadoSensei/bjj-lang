/**
 * The White Belt path: the six content packs in the order a learner meets them (#82 / P2.5-7).
 *
 * Words, stories and adventures come from the content packs. Only the pack order
 * and each pack's games set are listed here. Progress is derived from the
 * encounters the app already stores, so nothing new is saved.
 */
import { CONTENT_PACKS } from '../../content/packs';
import type { EncounterMap } from '../../types/encounter';

/** Packs in learning order, each with the games set that practises it. */
const WHITE_BELT_PATH_ORDER = [
  { packId: 'white-first-class', gameSetId: 'games-white-belt-1' },
  { packId: 'white-greetings', gameSetId: 'games-white-greetings' },
  { packId: 'white-numbers', gameSetId: 'games-white-numbers' },
  { packId: 'white-body', gameSetId: 'games-white-body' },
  { packId: 'white-actions', gameSetId: 'games-white-actions' },
  { packId: 'white-communication', gameSetId: 'games-white-communication' },
] as const;

export interface WhiteBeltPathEntry {
  /** Content pack ID, for example "white-greetings". */
  packId: string;
  storyId: string;
  scenarioId: string;
  gameSetId: string;
  /** IDs of the words this pack introduces. */
  wordIds: string[];
}

export interface PackProgress {
  /** How many of the pack's words the learner has met. */
  seen: number;
  total: number;
  /** True once every word has been met. */
  complete: boolean;
}

/** The White Belt packs in order. Skips a pack that is missing from the registry. */
export function getWhiteBeltPath(): WhiteBeltPathEntry[] {
  const entries: WhiteBeltPathEntry[] = [];
  for (const { packId, gameSetId } of WHITE_BELT_PATH_ORDER) {
    const pack = CONTENT_PACKS.find((p) => p.id === packId);
    if (!pack || pack.stories.length === 0 || pack.scenarios.length === 0) continue;
    entries.push({
      packId,
      storyId: pack.stories[0].id,
      scenarioId: pack.scenarios[0].id,
      gameSetId,
      wordIds: pack.items.map((item) => item.id),
    });
  }
  return entries;
}

/** How many of a pack's words the learner has met in any mode. */
export function getPackProgress(entry: WhiteBeltPathEntry, encounters: EncounterMap): PackProgress {
  const total = entry.wordIds.length;
  const seen = entry.wordIds.filter((id) => encounters[id] !== undefined).length;
  return { seen, total, complete: total > 0 && seen === total };
}
