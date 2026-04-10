import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, STORAGE_KEYS } from "@/lib/constants";
import type { Settings } from "@/types";

interface SettingsState extends Settings {
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      updateSetting: (key, value) => set({ [key]: value }),
      resetDefaults: () => set(DEFAULT_SETTINGS),
    }),
    { name: STORAGE_KEYS.settings }
  )
);
