"use client";

import { useRef, useCallback } from "react";
import { getSound } from "@/lib/sound-db";

export type AmbientSound = string; // "none" | "lofi" | "rain" | "whitenoise" | "cafe" | "custom:{id}"

export function useAudio() {
  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const chimeRef = useRef<HTMLAudioElement | null>(null);

  const playAmbient = useCallback(async (sound: AmbientSound, volume: number) => {
    // Stop current
    if (ambientRef.current) {
      ambientRef.current.pause();
      ambientRef.current = null;
    }

    if (sound === "none") return;

    let audioSrc: string;
    if (sound.startsWith("custom:")) {
      const id = sound.slice(7);
      const customSound = await getSound(id);
      if (!customSound) return;
      audioSrc = customSound.dataUrl;
    } else {
      audioSrc = `/sounds/${sound}.mp3`;
    }

    const audio = new Audio(audioSrc);
    audio.loop = true;
    audio.volume = volume;
    ambientRef.current = audio;

    try {
      audio.play().catch(() => {
        // Autoplay blocked — will play on next user interaction
      });
    } catch {
      // Ignore
    }
  }, []);

  const stopAmbient = useCallback(() => {
    if (ambientRef.current) {
      ambientRef.current.pause();
      ambientRef.current = null;
    }
  }, []);

  const pauseAmbient = useCallback(() => {
    ambientRef.current?.pause();
  }, []);

  const resumeAmbient = useCallback(() => {
    try {
      ambientRef.current?.play().catch(() => {});
    } catch {
      // Ignore
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (ambientRef.current) {
      ambientRef.current.volume = volume;
    }
  }, []);

  const playChime = useCallback(() => {
    const audio = new Audio("/sounds/chime.mp3");
    audio.volume = 0.7;
    chimeRef.current = audio;
    try {
      audio.play().catch(() => {});
    } catch {
      // Ignore
    }
  }, []);

  return {
    playAmbient,
    stopAmbient,
    pauseAmbient,
    resumeAmbient,
    setVolume,
    playChime,
  };
}
