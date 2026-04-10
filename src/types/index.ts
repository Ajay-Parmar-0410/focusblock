export type TimerPhase = "idle" | "focus" | "break" | "longBreak";

export interface Session {
  id: string;
  plannedTask: string;
  completedTask: string;
  category: string;
  durationMinutes: number;
  startedAt: string;
  completedAt: string;
  date: string;
  estimatedPomodoros?: number;
}

export interface Settings {
  focusDuration: number;
  breakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
  dailyGoalMinutes: number;
}

export interface TimerPreset {
  id: string;
  name: string;
  focusDuration: number;
  breakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
  isDefault: boolean;
}

export interface UserProfile {
  name: string;
  avatarDataUrl: string;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
}
