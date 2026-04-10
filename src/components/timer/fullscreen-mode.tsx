"use client";

import { useEffect, useCallback } from "react";
import { TimerDisplay } from "@/components/timer/timer-display";
import { Button } from "@/components/ui/button";
import { Play, Pause, Minimize2 } from "lucide-react";
import type { TimerPhase } from "@/types";

interface FullscreenModeProps {
  remainingSeconds: number;
  totalSeconds: number;
  phase: TimerPhase;
  isRunning: boolean;
  currentTask: string;
  onPause: () => void;
  onResume: () => void;
  onExit: () => void;
}

export function FullscreenMode({
  remainingSeconds,
  totalSeconds,
  phase,
  isRunning,
  currentTask,
  onPause,
  onResume,
  onExit,
}: FullscreenModeProps) {
  // Try to use Fullscreen API
  useEffect(() => {
    try {
      document.documentElement.requestFullscreen?.();
    } catch {
      // Not supported — CSS-only fullscreen
    }
    return () => {
      try {
        if (document.fullscreenElement) {
          document.exitFullscreen?.();
        }
      } catch {
        // Ignore
      }
    };
  }, []);

  // Exit fullscreen on Escape
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onExit();
      }
    },
    [onExit]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Exit if fullscreen API exits (e.g. browser back)
  useEffect(() => {
    const handler = () => {
      if (!document.fullscreenElement) {
        onExit();
      }
    };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, [onExit]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background animate-in fade-in duration-300">
      {/* Timer — larger */}
      <div className="scale-125 sm:scale-150">
        <TimerDisplay
          remainingSeconds={remainingSeconds}
          totalSeconds={totalSeconds}
          phase={phase}
        />
      </div>

      {/* Current task */}
      {currentTask && (
        <p className="mt-8 text-lg text-muted-foreground max-w-sm text-center truncate px-4">
          {currentTask}
        </p>
      )}

      {/* Minimal controls */}
      <div className="mt-8">
        {isRunning ? (
          <Button
            size="icon"
            onClick={onPause}
            className="h-14 w-14 rounded-full"
          >
            <Pause className="h-6 w-6" />
          </Button>
        ) : (
          <Button
            size="icon"
            onClick={onResume}
            className="h-14 w-14 rounded-full"
          >
            <Play className="h-6 w-6 ml-0.5" />
          </Button>
        )}
      </div>

      {/* Exit button */}
      <Button
        variant="ghost"
        size="sm"
        className="absolute bottom-6 right-6 gap-2 text-muted-foreground"
        onClick={onExit}
      >
        <Minimize2 className="h-4 w-4" />
        Exit
      </Button>
    </div>
  );
}
