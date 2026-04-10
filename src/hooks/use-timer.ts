"use client";

import { useEffect, useCallback, useRef } from "react";
import { useTimerStore } from "@/stores/timer-store";
import { useSettingsStore } from "@/stores/settings-store";
import { useSessionStore } from "@/stores/session-store";
import { useStreakStore } from "@/stores/streak-store";
import { useAudio } from "@/hooks/use-audio";
import type { TimerPhase } from "@/types";

export function useTimer() {
  const {
    phase,
    remainingSeconds,
    totalSeconds,
    isRunning,
    currentSessionCount,
    currentPlannedTask,
    currentCategory,
    showCompletionDialog,
    start,
    pause,
    resume,
    tick,
    setPhase,
    reset,
    setPlannedTask,
    completeSession,
    incrementSessionCount,
    setShowCompletionDialog,
    fullReset,
  } = useTimerStore();

  const settings = useSettingsStore();
  const addSession = useSessionStore((s) => s.addSession);
  const recordActivity = useStreakStore((s) => s.recordActivity);
  const { playChime } = useAudio();
  const focusStartTimeRef = useRef<string | null>(null);

  const getPhaseSeconds = useCallback(
    (p: TimerPhase): number => {
      switch (p) {
        case "focus":
          return settings.focusDuration * 60;
        case "break":
          return settings.breakDuration * 60;
        case "longBreak":
          return settings.longBreakDuration * 60;
        default:
          return settings.focusDuration * 60;
      }
    },
    [settings.focusDuration, settings.breakDuration, settings.longBreakDuration]
  );

  // Update browser tab title with timer countdown
  useEffect(() => {
    if (phase === "idle" || !isRunning) {
      document.title = "FocusBlock";
      return;
    }
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    const timeStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    const label = phase === "focus" ? "Focus" : "Break";
    document.title = `${timeStr} ${label} | FocusBlock`;
    return () => {
      document.title = "FocusBlock";
    };
  }, [phase, isRunning, remainingSeconds]);

  // Tick interval
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => tick(), 250);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  // Visibility change — recalculate on tab focus
  useEffect(() => {
    const handler = () => {
      if (!document.hidden && isRunning) {
        tick();
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [isRunning, tick]);

  // Timer completion
  useEffect(() => {
    if (remainingSeconds > 0 || !isRunning) return;
    if (phase === "idle") return;

    playChime();
    completeSession();

    if (phase === "focus") {
      // Save the completed focus session
      const now = new Date();
      const session = {
        id: crypto.randomUUID(),
        plannedTask: currentPlannedTask || "",
        completedTask: "",
        category: currentCategory,
        durationMinutes: customDurationRef.current ?? settings.focusDuration,
        startedAt: focusStartTimeRef.current || now.toISOString(),
        completedAt: now.toISOString(),
        date: now.toISOString().split("T")[0],
        estimatedPomodoros: estimatedPomodorosRef.current || undefined,
      };
      addSession(session);
      recordActivity(session.date);
      incrementSessionCount();
      setShowCompletionDialog(true);

      // Determine next phase
      const newCount = currentSessionCount + 1;
      const nextPhase: TimerPhase =
        newCount % settings.sessionsBeforeLongBreak === 0
          ? "longBreak"
          : "break";
      const nextSeconds = getPhaseSeconds(nextPhase);
      setPhase(nextPhase, nextSeconds);
    } else {
      // Break or long break ended — go to focus
      const nextSeconds = getPhaseSeconds("focus");
      setPhase("focus", nextSeconds);
    }
  }, [
    remainingSeconds,
    isRunning,
    phase,
    playChime,
    completeSession,
    currentPlannedTask,
    currentCategory,
    settings,
    addSession,
    recordActivity,
    incrementSessionCount,
    setShowCompletionDialog,
    currentSessionCount,
    setPhase,
    getPhaseSeconds,
  ]);

  const customDurationRef = useRef<number | null>(null);
  const estimatedPomodorosRef = useRef<number>(0);

  const startFocus = useCallback(
    (task: string, category: string, durationMinutes?: number, estimatedPomodoros?: number) => {
      setPlannedTask(task, category);
      focusStartTimeRef.current = new Date().toISOString();
      const seconds = durationMinutes
        ? durationMinutes * 60
        : getPhaseSeconds("focus");
      customDurationRef.current = durationMinutes ?? null;
      estimatedPomodorosRef.current = estimatedPomodoros ?? 0;
      setPhase("focus", seconds);
      start(seconds);
    },
    [setPlannedTask, getPhaseSeconds, setPhase, start]
  );

  const startBreak = useCallback(() => {
    const seconds = getPhaseSeconds(phase === "idle" ? "break" : phase);
    start(seconds);
  }, [getPhaseSeconds, phase, start]);

  const handlePause = useCallback(() => pause(), [pause]);
  const handleResume = useCallback(() => resume(), [resume]);

  const handleSkip = useCallback(() => {
    if (phase === "focus") {
      // Skipping focus — don't save session, go to break
      completeSession();
      const nextPhase: TimerPhase =
        (currentSessionCount + 1) % settings.sessionsBeforeLongBreak === 0
          ? "longBreak"
          : "break";
      const nextSeconds = getPhaseSeconds(nextPhase);
      setPhase(nextPhase, nextSeconds);
    } else if (phase === "break" || phase === "longBreak") {
      // Skipping break — go to focus
      completeSession();
      const nextSeconds = getPhaseSeconds("focus");
      setPhase("focus", nextSeconds);
    }
  }, [
    phase,
    completeSession,
    currentSessionCount,
    settings.sessionsBeforeLongBreak,
    getPhaseSeconds,
    setPhase,
  ]);

  const handleReset = useCallback(() => {
    if (phase === "idle") return;
    reset(getPhaseSeconds(phase));
  }, [phase, reset, getPhaseSeconds]);

  return {
    phase,
    remainingSeconds,
    totalSeconds,
    isRunning,
    currentSessionCount,
    currentPlannedTask,
    showCompletionDialog,
    sessionsBeforeLongBreak: settings.sessionsBeforeLongBreak,
    startFocus,
    startBreak,
    pause: handlePause,
    resume: handleResume,
    skip: handleSkip,
    reset: handleReset,
    fullReset,
    setShowCompletionDialog,
  };
}
