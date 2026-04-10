"use client";

import { useState } from "react";
import { useSessionStore } from "@/stores/session-store";
import { groupSessionsByDate, formatDate } from "@/lib/date-utils";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Pencil, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Session } from "@/types";

function SessionRow({ session }: { session: Session }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(session.completedTask);
  const updateSession = useSessionStore((s) => s.updateSession);
  const deleteSession = useSessionStore((s) => s.deleteSession);

  const handleSave = () => {
    updateSession(session.id, { completedTask: note });
    setEditing(false);
  };

  const time = new Date(session.startedAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
        {session.durationMinutes}m
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{session.plannedTask}</p>
        {editing ? (
          <div className="flex items-center gap-1 mt-1">
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-7 text-xs"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              autoFocus
            />
            <Button size="icon" variant="ghost" onClick={handleSave} className="h-7 w-7">
              <Check className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          session.completedTask && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {session.completedTask}
            </p>
          )
        )}
        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
          <span>{time}</span>
          {session.category && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
              {session.category}
            </span>
          )}
        </div>
      </div>
      <div className="flex gap-1 shrink-0">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => setEditing(!editing)}
          className="h-7 w-7"
        >
          <Pencil className="h-3 w-3" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => deleteSession(session.id)}
          className="h-7 w-7 text-destructive"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

interface SessionTableProps {
  searchQuery: string;
  startDate: string;
  endDate: string;
}

export function SessionTable({
  searchQuery,
  startDate,
  endDate,
}: SessionTableProps) {
  const sessions = useSessionStore((s) => s.sessions);

  const filtered = sessions.filter((s) => {
    if (startDate && s.date < startDate) return false;
    if (endDate && s.date > endDate) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        s.plannedTask.toLowerCase().includes(q) ||
        s.completedTask.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const grouped = groupSessionsByDate(filtered);
  const sortedDates = Array.from(grouped.keys()).sort().reverse();

  if (sortedDates.length === 0) {
    return (
      <p className="text-center text-sm text-muted-foreground py-8">
        No sessions found
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {sortedDates.map((date) => (
        <Card key={date}>
          <CardContent className="p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              {formatDate(date)}
            </h3>
            {grouped.get(date)!.map((session) => (
              <SessionRow key={session.id} session={session} />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
