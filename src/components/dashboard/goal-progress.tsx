"use client";

import { useSessionStore } from "@/stores/session-store";
import { useSettingsStore } from "@/stores/settings-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTodayStr } from "@/lib/date-utils";

export function GoalProgress() {
  const sessions = useSessionStore((s) => s.sessions);
  const dailyGoalMinutes = useSettingsStore((s) => s.dailyGoalMinutes);

  const today = getTodayStr();
  const todayMinutes = sessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const progress = Math.min(100, (todayMinutes / dailyGoalMinutes) * 100);
  const isComplete = progress >= 100;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Daily Goal</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>
            {Math.floor(todayMinutes / 60)}h {todayMinutes % 60}m
          </span>
          <span className="text-muted-foreground">
            {Math.floor(dailyGoalMinutes / 60)}h goal
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${progress}%`,
              backgroundColor: isComplete
                ? "hsl(142, 71%, 45%)"
                : "hsl(217, 91%, 60%)",
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground text-right">
          {Math.round(progress)}%
        </p>
      </CardContent>
    </Card>
  );
}
