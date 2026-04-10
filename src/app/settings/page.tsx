"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { TimerConfig } from "@/components/settings/timer-config";
import { GoalConfig } from "@/components/settings/goal-config";
import { ThemeToggle } from "@/components/settings/theme-toggle";
import { PresetManager } from "@/components/settings/preset-manager";
import { ProfileConfig } from "@/components/settings/profile-config";
import { CustomSounds } from "@/components/settings/custom-sounds";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/stores/settings-store";
import { loadSeedData } from "@/lib/seed-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Trash2, Download } from "lucide-react";
import { useSessionStore } from "@/stores/session-store";
import { exportAsJSON, exportAsCSV, downloadFile } from "@/lib/export";

export default function SettingsPage() {
  const resetDefaults = useSettingsStore((s) => s.resetDefaults);
  const sessions = useSessionStore((s) => s.sessions);
  const [seedLoaded, setSeedLoaded] = useState(false);

  const handleLoadDemo = () => {
    loadSeedData();
    setSeedLoaded(true);
    window.location.reload();
  };

  const handleClearData = () => {
    localStorage.removeItem("focusblock_sessions");
    localStorage.removeItem("focusblock_streaks");
    window.location.reload();
  };

  return (
    <>
      <Header />
      <div className="mx-auto max-w-md px-4 py-6 space-y-6">
        <h2 className="text-2xl font-bold">Settings</h2>
        <ProfileConfig />
        <PresetManager />
        <TimerConfig />
        <GoalConfig />
        <ThemeToggle />
        <CustomSounds />

        <Card>
          <CardHeader>
            <CardTitle>Export Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() =>
                downloadFile(
                  exportAsJSON(sessions),
                  "focusblock-sessions.json",
                  "application/json"
                )
              }
            >
              <Download className="h-4 w-4" />
              Export as JSON
            </Button>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() =>
                downloadFile(
                  exportAsCSV(sessions),
                  "focusblock-sessions.csv",
                  "text/csv"
                )
              }
            >
              <Download className="h-4 w-4" />
              Export as CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleLoadDemo}
              disabled={seedLoaded}
            >
              <Database className="h-4 w-4" />
              {seedLoaded ? "Demo Data Loaded!" : "Load Demo Data"}
            </Button>
            <Button
              variant="outline"
              className="w-full gap-2 text-destructive hover:text-destructive"
              onClick={handleClearData}
            >
              <Trash2 className="h-4 w-4" />
              Clear All Session Data
            </Button>
          </CardContent>
        </Card>

        <Button
          variant="outline"
          className="w-full"
          onClick={resetDefaults}
        >
          Reset to Defaults
        </Button>
      </div>
    </>
  );
}
