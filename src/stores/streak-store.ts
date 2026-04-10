import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/constants";
import type { StreakData } from "@/types";

interface StreakState extends StreakData {
  recordActivity: (dateStr: string) => void;
}

function daysBetween(a: string, b: string): number {
  const msPerDay = 86400000;
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / msPerDay
  );
}

export const useStreakStore = create<StreakState>()(
  persist(
    (set, get) => ({
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: "",

      recordActivity: (dateStr) => {
        const { lastActiveDate, currentStreak, longestStreak } = get();

        if (dateStr === lastActiveDate) return;

        const gap = lastActiveDate ? daysBetween(lastActiveDate, dateStr) : 0;

        let newStreak: number;
        if (gap === 1) {
          newStreak = currentStreak + 1;
        } else if (gap === 0 || !lastActiveDate) {
          newStreak = 1;
        } else {
          newStreak = 1;
        }

        set({
          currentStreak: newStreak,
          longestStreak: Math.max(longestStreak, newStreak),
          lastActiveDate: dateStr,
        });
      },
    }),
    { name: STORAGE_KEYS.streaks }
  )
);
