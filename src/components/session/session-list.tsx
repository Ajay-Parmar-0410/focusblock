"use client";

import { useSessionStore } from "@/stores/session-store";
import { SessionCard } from "./session-card";

function getTodayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export function SessionList() {
  const sessions = useSessionStore((s) => s.sessions);
  const today = getTodayStr();
  const todaySessions = sessions.filter((s) => s.date === today);

  if (todaySessions.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        No sessions yet today. Start a focus session!
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {todaySessions.map((session) => (
        <SessionCard key={session.id} session={session} />
      ))}
    </div>
  );
}
