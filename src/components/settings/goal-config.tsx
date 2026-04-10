"use client";

import { useSettingsStore } from "@/stores/settings-store";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function GoalConfig() {
  const dailyGoalMinutes = useSettingsStore((s) => s.dailyGoalMinutes);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const hours = Math.floor(dailyGoalMinutes / 60);
  const mins = dailyGoalMinutes % 60;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Goal</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Target</span>
          <span className="text-lg font-bold">
            {hours}h {mins > 0 ? `${mins}m` : ""} / day
          </span>
        </div>
        <Slider
          value={[dailyGoalMinutes]}
          onValueChange={([v]) => updateSetting("dailyGoalMinutes", v)}
          min={30}
          max={1200}
          step={15}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>30m</span>
          <span>20h</span>
        </div>
      </CardContent>
    </Card>
  );
}
