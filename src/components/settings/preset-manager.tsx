"use client";

import { useState } from "react";
import { usePresetStore } from "@/stores/preset-store";
import { useSettingsStore } from "@/stores/settings-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Trash2, Plus } from "lucide-react";

export function PresetManager() {
  const presets = usePresetStore((s) => s.presets);
  const addPreset = usePresetStore((s) => s.addPreset);
  const deletePreset = usePresetStore((s) => s.deletePreset);
  const applyPreset = usePresetStore((s) => s.applyPreset);

  const settings = useSettingsStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");

  const handleSave = () => {
    if (!newName.trim()) return;
    addPreset({
      name: newName.trim(),
      focusDuration: settings.focusDuration,
      breakDuration: settings.breakDuration,
      longBreakDuration: settings.longBreakDuration,
      sessionsBeforeLongBreak: settings.sessionsBeforeLongBreak,
    });
    setNewName("");
    setShowAdd(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Timer Presets</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {presets.map((preset) => (
          <div
            key={preset.id}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <div>
              <p className="text-sm font-medium">{preset.name}</p>
              <p className="text-xs text-muted-foreground">
                {preset.focusDuration}/{preset.breakDuration}/
                {preset.longBreakDuration} min
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => applyPreset(preset.id)}
                title="Apply preset"
              >
                <Play className="h-4 w-4" />
              </Button>
              {!preset.isDefault && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deletePreset(preset.id)}
                  title="Delete preset"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </div>
          </div>
        ))}

        {showAdd ? (
          <div className="flex gap-2">
            <Input
              placeholder="Preset name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              autoFocus
            />
            <Button size="sm" onClick={handleSave} disabled={!newName.trim()}>
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={() => setShowAdd(true)}
            disabled={presets.length >= 10}
          >
            <Plus className="h-4 w-4" />
            Save Current as Preset
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
