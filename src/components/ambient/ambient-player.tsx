"use client";

import { useState, useEffect, useCallback } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAudio, type AmbientSound } from "@/hooks/use-audio";
import { useTimerStore } from "@/stores/timer-store";
import { getAllSounds } from "@/lib/sound-db";
import type { CustomSound } from "@/lib/sound-db";

const BUILT_IN_SOUNDS: { value: string; label: string }[] = [
  { value: "none", label: "None" },
  { value: "lofi", label: "Lo-fi" },
  { value: "rain", label: "Rain" },
  { value: "whitenoise", label: "White Noise" },
  { value: "cafe", label: "Cafe" },
];

export function AmbientPlayer() {
  const [sound, setSound] = useState<AmbientSound>("none");
  const [volume, setVolume] = useState(0.5);
  const [expanded, setExpanded] = useState(false);
  const [customSounds, setCustomSounds] = useState<CustomSound[]>([]);
  const { playAmbient, stopAmbient, pauseAmbient, setVolume: setAudioVolume } =
    useAudio();

  useEffect(() => {
    getAllSounds().then(setCustomSounds).catch(() => {});
  }, [expanded]);

  const phase = useTimerStore((s) => s.phase);
  const isRunning = useTimerStore((s) => s.isRunning);

  // Auto-play/stop ambient based on timer state
  useEffect(() => {
    if (sound === "none") return;

    if (phase === "focus" && isRunning) {
      playAmbient(sound, volume);
    } else if (!isRunning && phase === "focus") {
      pauseAmbient();
    } else {
      stopAmbient();
    }
  }, [phase, isRunning, sound, volume, playAmbient, stopAmbient, pauseAmbient]);

  const handleVolumeChange = useCallback(
    ([v]: number[]) => {
      setVolume(v);
      setAudioVolume(v);
    },
    [setAudioVolume]
  );

  const handleSoundChange = useCallback(
    (v: string) => {
      const newSound = v as AmbientSound;
      setSound(newSound);
      if (newSound === "none") {
        stopAmbient();
      }
    },
    [stopAmbient]
  );

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setExpanded(!expanded)}
        aria-label="Toggle ambient sounds"
      >
        {sound === "none" ? (
          <VolumeX className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </Button>

      {expanded && (
        <div className="flex items-center gap-2">
          <Select value={sound} onValueChange={handleSoundChange}>
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BUILT_IN_SOUNDS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
              {customSounds.length > 0 && (
                <>
                  <div className="px-2 py-1.5 text-xs text-muted-foreground border-t mt-1 pt-1">
                    Custom
                  </div>
                  {customSounds.map((cs) => (
                    <SelectItem key={cs.id} value={`custom:${cs.id}`}>
                      {cs.name}
                    </SelectItem>
                  ))}
                </>
              )}
            </SelectContent>
          </Select>
          {sound !== "none" && (
            <Slider
              value={[volume]}
              onValueChange={handleVolumeChange}
              min={0}
              max={1}
              step={0.05}
              className="w-20"
            />
          )}
        </div>
      )}
    </div>
  );
}
