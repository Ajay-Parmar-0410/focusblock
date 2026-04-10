"use client";

import { cn } from "@/lib/utils";

interface SessionIndicatorProps {
  completedSessions: number;
  totalSessions: number;
}

export function SessionIndicator({
  completedSessions,
  totalSessions,
}: SessionIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: totalSessions }, (_, i) => (
        <div
          key={i}
          className={cn(
            "h-3 w-3 rounded-full transition-colors",
            i < completedSessions
              ? "bg-primary"
              : "bg-muted-foreground/20"
          )}
        />
      ))}
    </div>
  );
}
