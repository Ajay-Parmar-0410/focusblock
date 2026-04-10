"use client";

import type { Session } from "@/types";
import { Card, CardContent } from "@/components/ui/card";

interface SessionCardProps {
  session: Session;
}

function formatTimeShort(isoString: string): string {
  return new Date(isoString).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SessionCard({ session }: SessionCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
          {session.durationMinutes}m
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{session.plannedTask}</p>
          {session.completedTask && (
            <p className="text-sm text-muted-foreground truncate">
              {session.completedTask}
            </p>
          )}
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatTimeShort(session.startedAt)}</span>
            {session.category && (
              <>
                <span>-</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                  {session.category}
                </span>
              </>
            )}
            {session.estimatedPomodoros && session.estimatedPomodoros > 0 && (
              <>
                <span>-</span>
                <span>Est: {session.estimatedPomodoros} 🍅</span>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
