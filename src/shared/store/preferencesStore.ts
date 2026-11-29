import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';
export type ViewMode = 'grid' | 'list';

const MAX_RECENT_SEARCHES = 5;

interface PreferencesState {
  theme: Theme;
  viewMode: ViewMode;
  recentSearches: string[];
  yearlyGoal: number;
  simulateSaveErrors: boolean;
  toggleTheme: () => void;
  setViewMode: (viewMode: ViewMode) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  setYearlyGoal: (goal: number) => void;
  setSimulateSaveErrors: (value: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'light',
      viewMode: 'grid',
      recentSearches: [],
      yearlyGoal: 12,
      simulateSaveErrors: false,
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setViewMode: (viewMode) => set({ viewMode }),
      addRecentSearch: (query) =>
        set((s) => ({
          recentSearches: [
            query,
            ...s.recentSearches.filter((q) => q.toLowerCase() !== query.toLowerCase()),
          ].slice(0, MAX_RECENT_SEARCHES),
        })),
      clearRecentSearches: () => set({ recentSearches: [] }),
      setYearlyGoal: (yearlyGoal) => set({ yearlyGoal }),
      setSimulateSaveErrors: (simulateSaveErrors) => set({ simulateSaveErrors }),
    }),
    { name: 'book-tracker:preferences', version: 1 },
  ),
);
