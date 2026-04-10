"use client";

import type { TimerPhase } from "@/types";

interface TimerDisplayProps {
  remainingSeconds: number;
  totalSeconds: number;
  phase: TimerPhase;
}

const RADIUS = 120;
const STROKE_WIDTH = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SIZE = (RADIUS + STROKE_WIDTH) * 2;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function getPhaseLabel(phase: TimerPhase): string {
  switch (phase) {
    case "focus":
      return "Focus";
    case "break":
      return "Short Break";
    case "longBreak":
      return "Long Break";
    default:
      return "Ready";
  }
}

function getPhaseColor(phase: TimerPhase): string {
  switch (phase) {
    case "focus":
      return "hsl(217, 91%, 60%)";
    case "break":
      return "hsl(142, 71%, 45%)";
    case "longBreak":
      return "hsl(142, 71%, 45%)";
    default:
      return "hsl(217, 91%, 60%)";
  }
}

export function TimerDisplay({
  remainingSeconds,
  totalSeconds,
  phase,
}: TimerDisplayProps) {
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 1;
  const offset = CIRCUMFERENCE * (1 - progress);
  const color = getPhaseColor(phase);

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="rotate-[-90deg]"
      >
        {/* Background ring */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE_WIDTH}
          className="text-muted/40"
        />
        {/* Progress ring */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.5s linear" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center gap-1">
        <span className="text-6xl font-bold tabular-nums tracking-tight">
          {formatTime(remainingSeconds)}
        </span>
        <span
          className="text-sm font-medium uppercase tracking-widest"
          style={{ color }}
        >
          {getPhaseLabel(phase)}
        </span>
      </div>
    </div>
  );
}
