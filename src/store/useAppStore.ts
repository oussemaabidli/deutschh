import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemeMode, UserProgress, UserSettings } from '../types/domain';
import { createDefaultProgress } from '../storage/repository';
import { storageRepository } from '../storage/dexieRepository';

interface AppStoreState {
  progress: UserProgress;
  isHydrated: boolean;
  isLoading: boolean;
  storageError: string | null;

  hydrate: () => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => Promise<void>;
  toggleTheme: () => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
  exportProgressJson: () => string;
  importProgressJson: (rawJson: string) => Promise<void>;
  resetAllProgress: () => Promise<void>;
  clearError: () => void;
}

export const useAppStore = create<AppStoreState>()(
  persist(
    (set, get) => ({
      progress: createDefaultProgress(),
      isHydrated: false,
      isLoading: false,
      storageError: null,

      hydrate: async () => {
        set({ isLoading: true, storageError: null });
        try {
          const loaded = await storageRepository.loadProgress();
          set({
            progress: loaded,
            isHydrated: true,
            isLoading: false,
          });
        } catch (err) {
          set({
            isHydrated: true,
            isLoading: false,
            storageError:
              err instanceof Error
                ? err.message
                : 'Impossible de charger votre progression locale.',
          });
        }
      },

      updateSettings: async (partial) => {
        const current = get().progress;
        const updated: UserProgress = {
          ...current,
          settings: {
            ...current.settings,
            ...partial,
          },
        };
        set({ progress: updated, storageError: null });
        try {
          await storageRepository.saveProgress(updated);
        } catch (err) {
          set({
            storageError:
              err instanceof Error
                ? err.message
                : 'Erreur lors de la sauvegarde des paramètres.',
          });
        }
      },

      toggleTheme: async () => {
        const nextTheme: ThemeMode =
          get().progress.settings.theme === 'dark' ? 'light' : 'dark';
        await get().updateSettings({ theme: nextTheme });
      },

      setTheme: async (theme) => {
        await get().updateSettings({ theme });
      },

      exportProgressJson: () => {
        return storageRepository.exportJson(get().progress);
      },

      importProgressJson: async (rawJson) => {
        set({ isLoading: true, storageError: null });
        try {
          const imported = await storageRepository.importJson(rawJson);
          set({ progress: imported, isLoading: false });
        } catch (err) {
          set({
            isLoading: false,
            storageError:
              err instanceof Error ? err.message : 'Échec de l’importation JSON.',
          });
          throw err;
        }
      },

      resetAllProgress: async () => {
        set({ isLoading: true, storageError: null });
        try {
          const fresh = await storageRepository.resetProgress();
          set({ progress: fresh, isLoading: false });
        } catch (err) {
          set({
            isLoading: false,
            storageError:
              err instanceof Error ? err.message : 'Échec de la réinitialisation.',
          });
        }
      },

      clearError: () => set({ storageError: null }),
    }),
    {
      name: 'deutsch-master-ui-cache',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        progress: state.progress,
      }),
    }
  )
);
