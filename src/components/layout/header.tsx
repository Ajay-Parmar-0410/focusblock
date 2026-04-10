"use client";

import { useTheme } from "next-themes";
import { Sun, Moon, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientPlayer } from "@/components/ambient/ambient-player";
import { useProfileStore } from "@/stores/profile-store";

export function Header() {
  const { theme, setTheme } = useTheme();
  const name = useProfileStore((s) => s.name);
  const avatarDataUrl = useProfileStore((s) => s.avatarDataUrl);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          {avatarDataUrl ? (
            <img
              src={avatarDataUrl}
              alt="Avatar"
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : name ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <User className="h-4 w-4 text-primary" />
            </div>
          ) : null}
          <h1 className="text-lg font-bold tracking-tight">
            {name ? (
              <span>Hi, <span className="text-primary">{name}</span></span>
            ) : (
              <><span className="text-primary">Focus</span>Block</>
            )}
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <AmbientPlayer />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}
