import { create } from "zustand";
import type { TimerPhase } from "@/types";

interface TimerState {
  phase: TimerPhase;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  currentSessionCount: number;
  currentPlannedTask: string | null;
  currentCategory: string;
  startedAt: number | null;
  pausedElapsed: number;
  showCompletionDialog: boolean;

  start: (totalSeconds: number) => void;
  pause: () => void;
  resume: () => void;
  tick: () => void;
  setPhase: (phase: TimerPhase, totalSeconds: number) => void;
  skip: () => void;
  reset: (totalSeconds: number) => void;
  setPlannedTask: (task: string, category: string) => void;
  completeSession: () => void;
  incrementSessionCount: () => void;
  setShowCompletionDialog: (show: boolean) => void;
  fullReset: () => void;
}

export const useTimerStore = create<TimerState>()((set, get) => ({
  phase: "idle",
  remainingSeconds: 0,
  totalSeconds: 0,
  isRunning: false,
  currentSessionCount: 0,
  currentPlannedTask: null,
  currentCategory: "",
  startedAt: null,
  pausedElapsed: 0,
  showCompletionDialog: false,

  start: (totalSeconds) =>
    set({
      isRunning: true,
      totalSeconds,
      remainingSeconds: totalSeconds,
      startedAt: Date.now(),
      pausedElapsed: 0,
    }),

  pause: () => {
    const { startedAt, pausedElapsed } = get();
    const elapsed = startedAt
      ? pausedElapsed + (Date.now() - startedAt)
      : pausedElapsed;
    set({ isRunning: false, startedAt: null, pausedElapsed: elapsed });
  },

  resume: () =>
    set({ isRunning: true, startedAt: Date.now() }),

  tick: () => {
    const { startedAt, pausedElapsed, totalSeconds } = get();
    if (!startedAt) return;

    const elapsed = pausedElapsed + (Date.now() - startedAt);
    const remaining = Math.max(0, totalSeconds - Math.floor(elapsed / 1000));
    set({ remainingSeconds: remaining });
  },

  setPhase: (phase, totalSeconds) =>
    set({
      phase,
      totalSeconds,
      remainingSeconds: totalSeconds,
      isRunning: false,
      startedAt: null,
      pausedElapsed: 0,
    }),

  skip: () =>
    set({ remainingSeconds: 0 }),

  reset: (totalSeconds) =>
    set({
      remainingSeconds: totalSeconds,
      isRunning: false,
      startedAt: null,
      pausedElapsed: 0,
    }),

  setPlannedTask: (task, category) =>
    set({ currentPlannedTask: task, currentCategory: category }),

  completeSession: () =>
    set({ isRunning: false, startedAt: null, pausedElapsed: 0 }),

  incrementSessionCount: () =>
    set((state) => ({ currentSessionCount: state.currentSessionCount + 1 })),

  setShowCompletionDialog: (show) =>
    set({ showCompletionDialog: show }),

  fullReset: () =>
    set({
      phase: "idle",
      remainingSeconds: 0,
      totalSeconds: 0,
      isRunning: false,
      currentSessionCount: 0,
      currentPlannedTask: null,
      currentCategory: "",
      startedAt: null,
      pausedElapsed: 0,
      showCompletionDialog: false,
    }),
}));
