"use client";

import { useSettingsStore } from "@/stores/settings-store";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TimerConfig() {
  const {
    focusDuration,
    breakDuration,
    longBreakDuration,
    sessionsBeforeLongBreak,
    updateSetting,
  } = useSettingsStore();

  const fields = [
    {
      label: "Focus Duration (min)",
      value: focusDuration,
      key: "focusDuration" as const,
      min: 1,
      max: 120,
    },
    {
      label: "Short Break (min)",
      value: breakDuration,
      key: "breakDuration" as const,
      min: 1,
      max: 30,
    },
    {
      label: "Long Break (min)",
      value: longBreakDuration,
      key: "longBreakDuration" as const,
      min: 1,
      max: 60,
    },
    {
      label: "Sessions Before Long Break",
      value: sessionsBeforeLongBreak,
      key: "sessionsBeforeLongBreak" as const,
      min: 1,
      max: 10,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Timer Settings</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {fields.map(({ label, value, key, min, max }) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <label className="text-sm">{label}</label>
            <Input
              type="number"
              min={min}
              max={max}
              value={value}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!isNaN(v) && v >= min && v <= max) {
                  updateSetting(key, v);
                }
              }}
              className="w-20 text-center"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
