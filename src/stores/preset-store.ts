import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TimerPreset } from "@/types";
import { useSettingsStore } from "@/stores/settings-store";

const DEFAULT_PRESETS: TimerPreset[] = [
  {
    id: "classic",
    name: "Classic Pomodoro",
    focusDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15,
    sessionsBeforeLongBreak: 4,
    isDefault: true,
  },
  {
    id: "deep-work",
    name: "Deep Work",
    focusDuration: 50,
    breakDuration: 10,
    longBreakDuration: 30,
    sessionsBeforeLongBreak: 3,
    isDefault: true,
  },
  {
    id: "quick-tasks",
    name: "Quick Tasks",
    focusDuration: 15,
    breakDuration: 3,
    longBreakDuration: 10,
    sessionsBeforeLongBreak: 4,
    isDefault: true,
  },
];

interface PresetState {
  presets: TimerPreset[];
  addPreset: (preset: Omit<TimerPreset, "id" | "isDefault">) => void;
  deletePreset: (id: string) => void;
  applyPreset: (id: string) => void;
}

export const usePresetStore = create<PresetState>()(
  persist(
    (set, get) => ({
      presets: DEFAULT_PRESETS,

      addPreset: (preset) => {
        const { presets } = get();
        if (presets.length >= 10) return;
        const newPreset: TimerPreset = {
          ...preset,
          id: crypto.randomUUID(),
          isDefault: false,
        };
        set({ presets: [...presets, newPreset] });
      },

      deletePreset: (id) => {
        set((state) => ({
          presets: state.presets.filter(
            (p) => p.id !== id || p.isDefault
          ),
        }));
      },

      applyPreset: (id) => {
        const preset = get().presets.find((p) => p.id === id);
        if (!preset) return;
        const update = useSettingsStore.getState().updateSetting;
        update("focusDuration", preset.focusDuration);
        update("breakDuration", preset.breakDuration);
        update("longBreakDuration", preset.longBreakDuration);
        update("sessionsBeforeLongBreak", preset.sessionsBeforeLongBreak);
      },
    }),
    { name: "focusblock_presets" }
  )
);
