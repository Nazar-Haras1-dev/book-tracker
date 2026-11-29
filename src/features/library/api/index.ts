import { usePreferencesStore } from '../../../shared/store/preferencesStore';
import { createLibraryRepository } from './libraryRepository';

export const libraryRepository = createLibraryRepository({
  storage: window.localStorage,
  delayMs: 600,
  shouldFail: () => usePreferencesStore.getState().simulateSaveErrors,
});
