import type { Settings } from "@/types";

export const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25,
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
  dailyGoalMinutes: 240,
};

export const STORAGE_KEYS = {
  settings: "focusblock_settings",
  sessions: "focusblock_sessions",
  streaks: "focusblock_streaks",
} as const;

export const CATEGORIES = [
  "Coding",
  "Study",
  "Reading",
  "Writing",
  "Design",
  "Planning",
  "Other",
] as const;
