"use client";

import { Play, Pause, SkipForward, RotateCcw, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TimerPhase } from "@/types";

interface TimerControlsProps {
  phase: TimerPhase;
  isRunning: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onReset: () => void;
  onFullscreen?: () => void;
}

export function TimerControls({
  phase,
  isRunning,
  onPlay,
  onPause,
  onResume,
  onSkip,
  onReset,
  onFullscreen,
}: TimerControlsProps) {
  const isIdle = phase === "idle";

  return (
    <div className="flex items-center gap-3">
      {/* Reset button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onReset}
        disabled={isIdle}
        aria-label="Reset timer"
        className="h-12 w-12 rounded-full active:scale-95 transition-transform"
      >
        <RotateCcw className="h-5 w-5" />
      </Button>

      {/* Play / Pause button */}
      {isIdle ? (
        <Button
          size="icon"
          onClick={onPlay}
          aria-label="Start focus session"
          className="h-16 w-16 rounded-full active:scale-95 transition-transform"
        >
          <Play className="h-7 w-7 ml-1" />
        </Button>
      ) : isRunning ? (
        <Button
          size="icon"
          onClick={onPause}
          aria-label="Pause timer"
          className="h-16 w-16 rounded-full active:scale-95 transition-transform"
        >
          <Pause className="h-7 w-7" />
        </Button>
      ) : (
        <Button
          size="icon"
          onClick={onResume}
          aria-label="Resume timer"
          className="h-16 w-16 rounded-full active:scale-95 transition-transform"
        >
          <Play className="h-7 w-7 ml-1" />
        </Button>
      )}

      {/* Skip button */}
      <Button
        variant="outline"
        size="icon"
        onClick={onSkip}
        disabled={isIdle}
        aria-label="Skip to next phase"
        className="h-12 w-12 rounded-full active:scale-95 transition-transform"
      >
        <SkipForward className="h-5 w-5" />
      </Button>

      {/* Fullscreen button */}
      {!isIdle && onFullscreen && (
        <Button
          variant="outline"
          size="icon"
          onClick={onFullscreen}
          aria-label="Focus mode"
          className="h-10 w-10 rounded-full active:scale-95 transition-transform"
        >
          <Maximize className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
