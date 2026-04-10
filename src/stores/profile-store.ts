import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProfileState {
  name: string;
  avatarDataUrl: string;
  setName: (name: string) => void;
  setAvatar: (dataUrl: string) => void;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: "",
      avatarDataUrl: "",

      setName: (name) => set({ name }),
      setAvatar: (avatarDataUrl) => set({ avatarDataUrl }),
      clearProfile: () => set({ name: "", avatarDataUrl: "" }),
    }),
    { name: "focusblock_profile" }
  )
);
