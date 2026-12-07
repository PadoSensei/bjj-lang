import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  readerProgressStorage,
  READER_PROGRESS_STORAGE_KEY,
} from '../../src/services/storage/readerProgressStorage';

describe('readerProgressStorage (#42)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  it('uses its own versioned key', () => {
    expect(READER_PROGRESS_STORAGE_KEY).toBe('bjj_lang_reader_progress_v1');
  });

  it('returns an empty map when nothing is stored', async () => {
    expect(await readerProgressStorage.loadReaderProgress()).toEqual({});
  });

  it('round-trips progress', async () => {
    const map = { 'story-white-first-class': { lastPageIndex: 2, completed: false, updatedAt: 10 } };
    expect(await readerProgressStorage.saveReaderProgress(map)).toBe(true);
    expect(await readerProgressStorage.loadReaderProgress()).toEqual(map);
  });

  it('resets malformed data instead of crashing', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    await AsyncStorage.setItem(READER_PROGRESS_STORAGE_KEY, JSON.stringify({ s: { lastPageIndex: -1 } }));
    expect(await readerProgressStorage.loadReaderProgress()).toEqual({});
    await AsyncStorage.setItem(READER_PROGRESS_STORAGE_KEY, '{not json');
    expect(await readerProgressStorage.loadReaderProgress()).toEqual({});
  });

  it('reports a failed save', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('full'));
    expect(await readerProgressStorage.saveReaderProgress({})).toBe(false);
  });
});
