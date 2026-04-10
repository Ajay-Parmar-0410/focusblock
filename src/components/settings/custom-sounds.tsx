"use client";

import { useState, useEffect, useRef } from "react";
import {
  getAllSounds,
  addSound,
  deleteSound,
  MAX_SOUNDS,
  MAX_FILE_SIZE,
} from "@/lib/sound-db";
import type { CustomSound } from "@/lib/sound-db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Trash2, Play, Square } from "lucide-react";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CustomSounds() {
  const [sounds, setSounds] = useState<CustomSound[]>([]);
  const [error, setError] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadSounds = async () => {
    try {
      const all = await getAllSounds();
      setSounds(all);
    } catch {
      // IndexedDB not available
    }
  };

  useEffect(() => {
    loadSounds();
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (file.size > MAX_FILE_SIZE) {
      setError("File must be under 10MB");
      return;
    }

    const name = file.name.replace(/\.[^.]+$/, "");
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await addSound({
          id: crypto.randomUUID(),
          name,
          dataUrl: reader.result as string,
          sizeBytes: file.size,
          createdAt: new Date().toISOString(),
        });
        await loadSounds();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save sound");
      }
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
    }
    await deleteSound(id);
    await loadSounds();
  };

  const handlePreview = (sound: CustomSound) => {
    if (playingId === sound.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }

    audioRef.current?.pause();
    const audio = new Audio(sound.dataUrl);
    audioRef.current = audio;
    setPlayingId(sound.id);

    // Stop after 10 seconds
    const timeout = setTimeout(() => {
      audio.pause();
      setPlayingId(null);
    }, 10_000);

    audio.onended = () => {
      clearTimeout(timeout);
      setPlayingId(null);
    };

    audio.play().catch(() => setPlayingId(null));
  };

  const totalSize = sounds.reduce((sum, s) => sum + s.sizeBytes, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom Sounds</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          {sounds.length}/{MAX_SOUNDS} sounds ({formatBytes(totalSize)})
        </p>

        {sounds.map((sound) => (
          <div
            key={sound.id}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <div>
              <p className="text-sm font-medium">{sound.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(sound.sizeBytes)}
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handlePreview(sound)}
              >
                {playingId === sound.id ? (
                  <Square className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(sound.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}

        {error && <p className="text-sm text-destructive">{error}</p>}

        <Button
          variant="outline"
          className="w-full gap-2"
          onClick={() => fileInputRef.current?.click()}
          disabled={sounds.length >= MAX_SOUNDS}
        >
          <Upload className="h-4 w-4" />
          Upload Sound
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={handleUpload}
        />
      </CardContent>
    </Card>
  );
}
