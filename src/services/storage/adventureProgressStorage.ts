import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AdventureProgressMap,
  AdventureProgressMapSchema,
} from '../../types/adventure';

export const ADVENTURE_PROGRESS_STORAGE_KEY = 'bjj_lang_adventure_progress_v1';

export const DEFAULT_ADVENTURE_PROGRESS: AdventureProgressMap = {};

export const adventureProgressStorage = {
  /** Load adventure progress keyed by scenario ID. Returns {} on any error. */
  async loadAdventureProgress(): Promise<AdventureProgressMap> {
    try {
      const jsonString = await AsyncStorage.getItem(ADVENTURE_PROGRESS_STORAGE_KEY);
      if (!jsonString) return { ...DEFAULT_ADVENTURE_PROGRESS };
      const result = AdventureProgressMapSchema.safeParse(JSON.parse(jsonString));
      if (!result.success) {
        console.warn('Adventure progress data malformed – resetting.');
        return { ...DEFAULT_ADVENTURE_PROGRESS };
      }
      return result.data;
    } catch (error) {
      console.warn('Failed to load adventure progress:', error);
      return { ...DEFAULT_ADVENTURE_PROGRESS };
    }
  },

  /** Persist the full progress map. Returns true on success. */
  async saveAdventureProgress(progress: AdventureProgressMap): Promise<boolean> {
    try {
      await AsyncStorage.setItem(ADVENTURE_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
      return true;
    } catch (error) {
      console.warn('Failed to save adventure progress:', error);
      return false;
    }
  },
};
