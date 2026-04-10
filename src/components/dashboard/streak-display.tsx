"use client";

import { useSessionStore } from "@/stores/session-store";
import { getCurrentStreak, getLongestStreak } from "@/lib/analytics";
import { Card, CardContent } from "@/components/ui/card";

export function StreakDisplay() {
  const sessions = useSessionStore((s) => s.sessions);
  const current = getCurrentStreak(sessions);
  const longest = getLongestStreak(sessions);

  return (
    <Card>
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <span
            className={`text-3xl ${current >= 3 ? "animate-pulse" : ""}`}
            role="img"
            aria-label="fire"
          >
            🔥
          </span>
          <div>
            <p className="text-2xl font-bold">{current}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">{longest}</p>
          <p className="text-xs text-muted-foreground">Longest</p>
        </div>
      </CardContent>
    </Card>
  );
}
