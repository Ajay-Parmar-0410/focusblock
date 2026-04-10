"use client";

import { useRef } from "react";
import { useProfileStore } from "@/stores/profile-store";
import { resizeImage } from "@/lib/image-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Upload, Trash2 } from "lucide-react";

export function ProfileConfig() {
  const name = useProfileStore((s) => s.name);
  const avatarDataUrl = useProfileStore((s) => s.avatarDataUrl);
  const setName = useProfileStore((s) => s.setName);
  const setAvatar = useProfileStore((s) => s.setAvatar);
  const clearProfile = useProfileStore((s) => s.clearProfile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImage(file, 200, 0.7);
      setAvatar(dataUrl);
    } catch {
      // Silently fail — user can retry
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted flex items-center justify-center">
            {avatarDataUrl ? (
              <img
                src={avatarDataUrl}
                alt="Avatar"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3 w-3" />
              Upload Photo
            </Button>
            {avatarDataUrl && (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-destructive"
                onClick={() => setAvatar("")}
              >
                <Trash2 className="h-3 w-3" />
                Remove Photo
              </Button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Display Name</label>
          <Input
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {(name || avatarDataUrl) && (
          <Button
            variant="outline"
            size="sm"
            className="text-destructive"
            onClick={clearProfile}
          >
            Clear Profile
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
