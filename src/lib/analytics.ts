import type { Session } from "@/types";

interface DayData {
  date: string;
  minutes: number;
}

interface CategoryData {
  category: string;
  minutes: number;
  count: number;
}

export function getDailyFocusMinutes(
  sessions: Session[],
  days: number
): DayData[] {
  const result: DayData[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const minutes = sessions
      .filter((s) => s.date === dateStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    result.push({ date: dateStr, minutes });
  }

  return result;
}

export function getWeeklyFocusMinutes(
  sessions: Session[],
  weeks: number
): DayData[] {
  const result: DayData[] = [];
  const today = new Date();

  for (let i = weeks - 1; i >= 0; i--) {
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() - i * 7);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 6);

    const startStr = weekStart.toISOString().split("T")[0];
    const endStr = weekEnd.toISOString().split("T")[0];

    const minutes = sessions
      .filter((s) => s.date >= startStr && s.date <= endStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const label = `${weekStart.getMonth() + 1}/${weekStart.getDate()}`;
    result.push({ date: label, minutes });
  }

  return result;
}

export function getMonthlyFocusMinutes(
  sessions: Session[],
  months: number
): DayData[] {
  const result: DayData[] = [];
  const today = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

    const minutes = sessions
      .filter((s) => s.date.startsWith(yearMonth))
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const label = d.toLocaleString("default", { month: "short" });
    result.push({ date: label, minutes });
  }

  return result;
}

export function getCurrentStreak(sessions: Session[]): number {
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.date))).sort().reverse();
  if (uniqueDates.length === 0) return 0;

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  // Streak must include today or yesterday
  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1]);
    const curr = new Date(uniqueDates[i]);
    const diffDays = Math.round(
      (prev.getTime() - curr.getTime()) / 86400000
    );
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function getLongestStreak(sessions: Session[]): number {
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.date))).sort();
  if (uniqueDates.length === 0) return 0;

  let longest = 1;
  let current = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1]);
    const curr = new Date(uniqueDates[i]);
    const diffDays = Math.round(
      (curr.getTime() - prev.getTime()) / 86400000
    );
    if (diffDays === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  return longest;
}

export function getAverageDailyFocus(
  sessions: Session[],
  days: number
): number {
  const daily = getDailyFocusMinutes(sessions, days);
  const total = daily.reduce((sum, d) => sum + d.minutes, 0);
  return Math.round(total / days);
}

export function getMostProductiveHour(sessions: Session[]): number | null {
  if (sessions.length === 0) return null;

  const hourMap = new Map<number, number>();
  for (const s of sessions) {
    const hour = new Date(s.startedAt).getHours();
    hourMap.set(hour, (hourMap.get(hour) || 0) + s.durationMinutes);
  }

  let maxHour = 0;
  let maxMinutes = 0;
  hourMap.forEach((minutes, hour) => {
    if (minutes > maxMinutes) {
      maxHour = hour;
      maxMinutes = minutes;
    }
  });

  return maxHour;
}

export function getCategoryBreakdown(sessions: Session[]): CategoryData[] {
  const map = new Map<string, { minutes: number; count: number }>();

  for (const s of sessions) {
    const cat = s.category || "Uncategorized";
    const existing = map.get(cat) || { minutes: 0, count: 0 };
    map.set(cat, {
      minutes: existing.minutes + s.durationMinutes,
      count: existing.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.minutes - a.minutes);
}
