import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReaderProgressMap, ReaderProgressMapSchema } from '../../types/reader';

export const READER_PROGRESS_STORAGE_KEY = 'bjj_lang_reader_progress_v1';

export const DEFAULT_READER_PROGRESS: ReaderProgressMap = {};

export const readerProgressStorage = {
  /**
   * Load reader progress, keyed by story ID.
   * Returns an empty map if nothing is stored, storage fails, or the data is malformed.
   */
  async loadReaderProgress(): Promise<ReaderProgressMap> {
    try {
      const jsonString = await AsyncStorage.getItem(READER_PROGRESS_STORAGE_KEY);
      if (!jsonString) {
        return { ...DEFAULT_READER_PROGRESS };
      }

      const validationResult = ReaderProgressMapSchema.safeParse(JSON.parse(jsonString));
      if (!validationResult.success) {
        console.warn('Reader progress storage contains malformed data. Resetting to default.');
        return { ...DEFAULT_READER_PROGRESS };
      }
      return validationResult.data;
    } catch (error) {
      console.warn('Failed to load reader progress from storage:', error);
      return { ...DEFAULT_READER_PROGRESS };
    }
  },

  /** Save the complete reader progress map. Returns true on success, false on failure. */
  async saveReaderProgress(progress: ReaderProgressMap): Promise<boolean> {
    try {
      await AsyncStorage.setItem(READER_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
      return true;
    } catch (error) {
      console.warn('Failed to save reader progress to storage:', error);
      return false;
    }
  },

  /** Clear reader progress (useful for testing or resetting). */
  async clearReaderProgressStorage(): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(READER_PROGRESS_STORAGE_KEY);
      return true;
    } catch (error) {
      console.warn('Failed to clear reader progress storage:', error);
      return false;
    }
  },
};
