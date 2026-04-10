"use client";

import { useSessionStore } from "@/stores/session-store";
import { useSettingsStore } from "@/stores/settings-store";

function getTodayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function DailySummary() {
  const sessions = useSessionStore((s) => s.sessions);
  const dailyGoalMinutes = useSettingsStore((s) => s.dailyGoalMinutes);

  const today = getTodayStr();
  const todaySessions = sessions.filter((s) => s.date === today);
  const totalMinutes = todaySessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const goalProgress = Math.min(100, (totalMinutes / dailyGoalMinutes) * 100);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Today: {todaySessions.length} session{todaySessions.length !== 1 ? "s" : ""}
        </span>
        <span className="font-medium">
          {hours > 0 && `${hours}h `}{mins}m / {Math.floor(dailyGoalMinutes / 60)}h
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${goalProgress}%`,
            backgroundColor:
              goalProgress >= 100
                ? "hsl(142, 71%, 45%)"
                : "hsl(217, 91%, 60%)",
          }}
        />
      </div>
    </div>
  );
}
