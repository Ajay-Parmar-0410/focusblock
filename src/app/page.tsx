"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { TimerDisplay } from "@/components/timer/timer-display";
import { TimerControls } from "@/components/timer/timer-controls";
import { SessionIndicator } from "@/components/timer/session-indicator";
import { TaskInputDialog } from "@/components/timer/task-input-dialog";
import { CompletionDialog } from "@/components/session/completion-dialog";
import { FullscreenMode } from "@/components/timer/fullscreen-mode";
import { SessionList } from "@/components/session/session-list";
import { DailySummary } from "@/components/session/daily-summary";
import { useTimer } from "@/hooks/use-timer";
import { useSettingsStore } from "@/stores/settings-store";

export default function TimerPage() {
  const [showTaskInput, setShowTaskInput] = useState(false);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const handleEnterFullscreen = () => setShowFullscreen(true);
  const handleExitFullscreen = () => setShowFullscreen(false);
  const timer = useTimer();
  const focusDuration = useSettingsStore((s) => s.focusDuration);

  const displayRemaining =
    timer.phase === "idle" ? focusDuration * 60 : timer.remainingSeconds;
  const displayTotal =
    timer.phase === "idle" ? focusDuration * 60 : timer.totalSeconds;

  const handlePlay = () => {
    if (timer.phase === "idle") {
      setShowTaskInput(true);
    } else if (timer.phase === "break" || timer.phase === "longBreak") {
      timer.startBreak();
    }
  };

  return (
    <>
      <Header />
      <div className="mx-auto max-w-md px-4 py-6">
        <div className="flex flex-col items-center gap-6">
          {/* Timer */}
          <TimerDisplay
            remainingSeconds={displayRemaining}
            totalSeconds={displayTotal}
            phase={timer.phase}
          />

          {/* Session indicator dots */}
          <SessionIndicator
            completedSessions={
              timer.currentSessionCount % timer.sessionsBeforeLongBreak
            }
            totalSessions={timer.sessionsBeforeLongBreak}
          />

          {/* Controls */}
          <TimerControls
            phase={timer.phase}
            isRunning={timer.isRunning}
            onPlay={handlePlay}
            onPause={timer.pause}
            onResume={timer.resume}
            onSkip={timer.skip}
            onReset={timer.reset}
            onFullscreen={handleEnterFullscreen}
          />

          {/* Daily summary */}
          <div className="w-full mt-4">
            <DailySummary />
          </div>

          {/* Today's sessions */}
          <div className="w-full">
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              Today&apos;s Sessions
            </h3>
            <SessionList />
          </div>
        </div>
      </div>

      {/* Task input dialog */}
      <TaskInputDialog
        open={showTaskInput}
        onOpenChange={setShowTaskInput}
        onStart={timer.startFocus}
      />

      {/* Completion dialog */}
      <CompletionDialog
        open={timer.showCompletionDialog}
        onOpenChange={timer.setShowCompletionDialog}
        plannedTask={timer.currentPlannedTask}
      />

      {/* Fullscreen focus mode */}
      {showFullscreen && (
        <FullscreenMode
          remainingSeconds={displayRemaining}
          totalSeconds={displayTotal}
          phase={timer.phase}
          isRunning={timer.isRunning}
          currentTask={timer.currentPlannedTask ?? ""}
          onPause={timer.pause}
          onResume={timer.resume}
          onExit={handleExitFullscreen}
        />
      )}
    </>
  );
}
