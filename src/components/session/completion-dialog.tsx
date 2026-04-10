"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSessionStore } from "@/stores/session-store";

interface CompletionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plannedTask: string | null;
}

export function CompletionDialog({
  open,
  onOpenChange,
  plannedTask,
}: CompletionDialogProps) {
  const [completedText, setCompletedText] = useState("");
  const sessions = useSessionStore((s) => s.sessions);
  const updateSession = useSessionStore((s) => s.updateSession);

  const handleSave = () => {
    // Update the most recent session's completedTask
    if (sessions.length > 0) {
      updateSession(sessions[0].id, { completedTask: completedText.trim() });
    }
    setCompletedText("");
    onOpenChange(false);
  };

  const handleSkip = () => {
    setCompletedText("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Session Complete!</DialogTitle>
          <DialogDescription>
            {plannedTask && (
              <span>
                You planned to: <strong className="text-foreground">{plannedTask}</strong>
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Input
            placeholder="What did you accomplish?"
            value={completedText}
            onChange={(e) => setCompletedText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            autoFocus
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleSkip} className="flex-1">
              Skip
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
