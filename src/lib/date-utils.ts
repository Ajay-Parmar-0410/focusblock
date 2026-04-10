import type { Session } from "@/types";

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatHour(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

export function groupSessionsByDate(
  sessions: Session[]
): Map<string, Session[]> {
  const groups = new Map<string, Session[]>();
  for (const session of sessions) {
    const existing = groups.get(session.date) || [];
    groups.set(session.date, [...existing, session]);
  }
  return groups;
}

export function getTodayStr(): string {
  return new Date().toISOString().split("T")[0];
}
