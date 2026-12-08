import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ADVENTURE_PROGRESS_STORAGE_KEY,
  adventureProgressStorage,
} from '../../src/services/storage/adventureProgressStorage';
import type { AdventureProgressMap } from '../../src/types/adventure';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('adventureProgressStorage', () => {
  it('returns an empty map when nothing is stored', async () => {
    const result = await adventureProgressStorage.loadAdventureProgress();
    expect(result).toEqual({});
  });

  it('saves and loads a progress map', async () => {
    const progress: AdventureProgressMap = {
      'scn-white-first-class': {
        lastNodeId: 'partner',
        endingsReached: [],
        completed: false,
        updatedAt: 1000,
      },
    };
    const ok = await adventureProgressStorage.saveAdventureProgress(progress);
    expect(ok).toBe(true);

    const loaded = await adventureProgressStorage.loadAdventureProgress();
    expect(loaded).toEqual(progress);
  });

  it('returns empty map for malformed data', async () => {
    // Values don't match the schema (missing required fields)
    await AsyncStorage.setItem(
      ADVENTURE_PROGRESS_STORAGE_KEY,
      JSON.stringify({ 'scn-test': { bad: true } })
    );
    const result = await adventureProgressStorage.loadAdventureProgress();
    expect(result).toEqual({});
  });

  it('returns empty map for invalid JSON', async () => {
    await AsyncStorage.setItem(ADVENTURE_PROGRESS_STORAGE_KEY, 'not-json');
    const result = await adventureProgressStorage.loadAdventureProgress();
    expect(result).toEqual({});
  });

  it('saves completed state with endings reached', async () => {
    const progress: AdventureProgressMap = {
      'scn-white-first-class': {
        lastNodeId: 'good-end',
        endingsReached: ['good'],
        completed: true,
        updatedAt: 2000,
      },
    };
    await adventureProgressStorage.saveAdventureProgress(progress);
    const loaded = await adventureProgressStorage.loadAdventureProgress();
    expect(loaded['scn-white-first-class']?.completed).toBe(true);
    expect(loaded['scn-white-first-class']?.endingsReached).toContain('good');
  });
});
