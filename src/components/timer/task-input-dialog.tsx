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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES } from "@/lib/constants";
import { useSettingsStore } from "@/stores/settings-store";

const QUICK_DURATIONS = [15, 25, 30, 45, 60, 90, 120];

interface TaskInputDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: (task: string, category: string, durationMinutes: number, estimatedPomodoros: number) => void;
}

export function TaskInputDialog({
  open,
  onOpenChange,
  onStart,
}: TaskInputDialogProps) {
  const defaultDuration = useSettingsStore((s) => s.focusDuration);
  const [task, setTask] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState(defaultDuration);
  const [customDuration, setCustomDuration] = useState("");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(0);

  const handleStart = () => {
    if (!task.trim()) return;
    onStart(task.trim(), category, duration, estimatedPomodoros);
    setTask("");
    setCategory("");
    setDuration(defaultDuration);
    setCustomDuration("");
    setEstimatedPomodoros(0);
    onOpenChange(false);
  };

  const handleCustomDuration = (value: string) => {
    setCustomDuration(value);
    const num = parseInt(value, 10);
    if (num >= 1 && num <= 240) {
      setDuration(num);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Start Focus Session</DialogTitle>
          <DialogDescription>
            What will you work on?
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Input
            placeholder="e.g., Build the timer component..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleStart()}
            autoFocus
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Category (optional)" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Duration picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Duration
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_DURATIONS.map((d) => (
                <Button
                  key={d}
                  type="button"
                  variant={duration === d && !customDuration ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setDuration(d);
                    setCustomDuration("");
                  }}
                >
                  {d}m
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Custom (1-240 min)"
                min={1}
                max={240}
                value={customDuration}
                onChange={(e) => handleCustomDuration(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Pomodoro estimation */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Estimated Pomodoros {estimatedPomodoros > 0 ? `(${estimatedPomodoros})` : "(optional)"}
            </label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEstimatedPomodoros(Math.max(0, estimatedPomodoros - 1))}
                disabled={estimatedPomodoros === 0}
              >
                -
              </Button>
              <div className="flex gap-0.5">
                {Array.from({ length: Math.min(estimatedPomodoros, 20) }).map((_, i) => (
                  <span key={i} className="text-sm">🍅</span>
                ))}
                {estimatedPomodoros === 0 && (
                  <span className="text-xs text-muted-foreground">No estimate</span>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEstimatedPomodoros(Math.min(20, estimatedPomodoros + 1))}
                disabled={estimatedPomodoros === 20}
              >
                +
              </Button>
            </div>
          </div>

          <Button onClick={handleStart} disabled={!task.trim()}>
            Start Focus ({duration}m)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
