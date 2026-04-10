# FocusBlock v2 — Feature Plan

## Context

FocusBlock v1 is a working Pomodoro timer PWA with session logging, analytics, and ambient sounds. All data is stored in localStorage (no server/database). This plan adds personalization, flexibility, and polish to make it shareable as a PWA where each user's data stays on their own device.

---

## Features Overview

| # | Feature | Priority | Effort |
|---|---------|----------|--------|
| 1 | Daily goal cap → 16 hours | High | Small |
| 2 | Custom session duration (on-the-fly) | High | Medium |
| 3 | Timer presets (saved profiles) | High | Medium |
| 4 | Pomodoro estimation per task | Medium | Medium |
| 5 | Browser tab title with timer | High | Small |
| 6 | Fullscreen focus mode | Medium | Medium |
| 7 | User profile (name + avatar/photo) | Medium | Medium |
| 8 | Custom user-uploaded sounds (max 5) | Medium | Large |
| 9 | Data export (JSON + CSV) | High | Small |
| 10 | PWA deployment (shareable link) | High | Medium |

---

## Phase 1: Quick Wins (Small Changes)

### 1.1 — Daily Goal Cap → 16 Hours

**What:** Change the daily goal slider max from 720 min (12h) to 960 min (16h).

**Files to modify:**
- `src/components/settings/goal-config.tsx` — change `max={720}` → `max={960}`, update "12h" label to "16h"

**Verify:** Settings page slider goes up to 16h. Dashboard goal progress bar works at 16h goal.

---

### 1.2 — Browser Tab Title with Timer

**What:** Show countdown in the browser tab: `25:00 Focus | FocusBlock` during sessions, revert to `FocusBlock` when idle.

**Files to modify:**
- `src/hooks/use-timer.ts` — add a `useEffect` that updates `document.title` on every tick
  - During focus: `"MM:SS Focus | FocusBlock"`
  - During break: `"MM:SS Break | FocusBlock"`
  - When idle/paused: `"FocusBlock"`

**Verify:** Start a focus session → tab title shows countdown. Pause → title reverts. Resume → countdown resumes in title.

---

### 1.3 — Data Export (JSON + CSV)

**What:** Export all session history as JSON or CSV from the Settings page.

**Files to create:**
- `src/lib/export.ts` — two pure functions:
  - `exportAsJSON(sessions: Session[]): string` — returns JSON string of all sessions
  - `exportAsCSV(sessions: Session[]): string` — returns CSV with headers: Date, Start Time, End Time, Duration (min), Planned Task, Completed Task, Category
  - `downloadFile(content: string, filename: string, mimeType: string): void` — creates a Blob, generates a temporary `<a>` download link, clicks it, and revokes the URL

**Files to modify:**
- `src/app/settings/page.tsx` — add "Export Data" card with two buttons:
  - "Export as JSON" → calls `downloadFile(exportAsJSON(sessions), "focusblock-sessions.json", "application/json")`
  - "Export as CSV" → calls `downloadFile(exportAsCSV(sessions), "focusblock-sessions.csv", "text/csv")`

**Verify:** Click each button → file downloads. Open JSON in editor → valid JSON array. Open CSV in Excel/Sheets → columns align correctly. Test with 0 sessions → exports empty file gracefully.

---

## Phase 2: Timer Flexibility

### 2.1 — Custom Session Duration (On-the-Fly)

**What:** When starting a focus session, let the user choose a custom duration instead of always using the default from settings. Add a duration picker to the task input dialog.

**Files to modify:**
- `src/components/timer/task-input-dialog.tsx`:
  - Add a "Duration" section with quick-pick buttons: 15, 25, 30, 45, 60, 90, 120 min
  - Add a custom input field for any other duration (1-240 min)
  - Default selection = the focus duration from settings store
  - Pass the chosen duration to `onStart` callback

- `src/components/timer/task-input-dialog.tsx` — update the `onStart` prop signature:
  - Current: `onStart: (task: string, category: string) => void`
  - New: `onStart: (task: string, category: string, durationMinutes: number) => void`

- `src/hooks/use-timer.ts` — update `startFocus` to accept custom duration:
  - Current: reads `settings.focusDuration` always
  - New: accepts `durationMinutes` parameter, uses that instead
  - Store actual duration on the session (not the default setting)

- `src/app/page.tsx` — pass the updated `startFocus` with duration argument

- `src/types/index.ts` — no changes needed (Session already has `durationMinutes`)

**Verify:** Open task dialog → see duration picker defaulting to 25 min. Tap "60" → start → timer shows 60:00. Session logs correct duration (60 min). Next session dialog still defaults to 25 min from settings.

---

### 2.2 — Timer Presets (Saved Profiles)

**What:** Let users save and switch between timer configurations. E.g., "Deep Work: 50/10/30", "Quick Task: 15/3/10", "Study: 45/15/20".

**New type in `src/types/index.ts`:**
```typescript
interface TimerPreset {
  id: string;
  name: string;
  focusDuration: number;
  breakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
}
```

**Files to create:**
- `src/stores/preset-store.ts` — Zustand store with persist middleware
  - State: `presets: TimerPreset[]`
  - Actions: `addPreset`, `updatePreset`, `deletePreset`, `applyPreset` (copies preset values into settings store)
  - Seed with 3 default presets:
    - "Classic Pomodoro" — 25/5/15/4
    - "Deep Work" — 50/10/30/3
    - "Quick Tasks" — 15/3/10/4
  - localStorage key: `focusblock_presets`

- `src/components/settings/preset-manager.tsx` — UI component:
  - List of saved presets as cards
  - Each card shows: name, focus/break/longBreak durations
  - "Apply" button → loads preset into settings
  - "Delete" button (except default presets)
  - "Save Current as Preset" button → saves current settings as a new preset with a name input
  - Maximum 10 presets

**Files to modify:**
- `src/app/settings/page.tsx` — add PresetManager component above TimerConfig
- `src/lib/constants.ts` — add `STORAGE_KEYS.presets` and default presets array

**Verify:** Create a "Deep Work" preset (50/10/30). Apply it → settings update. Switch back to "Classic" → settings revert. Delete a custom preset → gone. Presets persist across refresh.

---

### 2.3 — Pomodoro Estimation per Task

**What:** Before starting, user can estimate how many pomodoros (focus sessions) a task will take. After completion, track actual vs estimated.

**Files to modify:**
- `src/types/index.ts` — add to Session interface:
  ```typescript
  estimatedPomodoros: number;  // 0 = no estimate
  ```

- `src/components/timer/task-input-dialog.tsx`:
  - Add "Estimated Pomodoros" row with +/- stepper buttons (0-20, default 0 = skip)
  - Visual: show small tomato icons or dots for the count
  - Pass `estimatedPomodoros` to `onStart`

- `src/hooks/use-timer.ts` — update `startFocus` to accept and store `estimatedPomodoros` on the session

- `src/components/session/session-card.tsx` — show estimation badge if > 0:
  - "Est: 3 🍅" or "2/3 🍅" if tracking same task across sessions

- `src/components/dashboard/stats-cards.tsx` — add "Estimation Accuracy" stat:
  - Compare estimated vs actual pomodoros for tasks that had estimates
  - Show as percentage: "85% accuracy"

**Verify:** Set estimate of 3 pomodoros. Complete 1 session → card shows "1/3". Start same task again → continues tracking. Dashboard shows accuracy stat.

**Note:** Tracking "same task" is tricky. Simple approach: only show estimate on individual session cards, don't try to link sessions. The estimation is primarily a planning tool, not a tracking mechanism.

---

## Phase 3: Personalization

### 3.1 — User Profile (Name + Avatar)

**What:** User can set their name and upload a profile photo. Shown in the header. Data stays in localStorage.

**New type in `src/types/index.ts`:**
```typescript
interface UserProfile {
  name: string;
  avatarDataUrl: string;  // base64 data URL, max ~100KB
}
```

**Files to create:**
- `src/stores/profile-store.ts` — Zustand store with persist middleware
  - State: `name: string`, `avatarDataUrl: string`
  - Actions: `setName(name)`, `setAvatar(dataUrl)`, `clearProfile()`
  - localStorage key: `focusblock_profile`

- `src/components/settings/profile-config.tsx` — UI component:
  - Avatar: circular image preview (or default user icon if none)
  - "Upload Photo" button → opens file picker (accept="image/*")
  - On file select: read with FileReader, resize to 200x200 max using canvas, convert to base64 JPEG (quality 0.7), store in profile store
  - If result > 150KB, reduce quality further
  - "Remove Photo" button
  - Name: text input field
  - All changes save immediately to store

- `src/lib/image-utils.ts` — helper function:
  - `resizeImage(file: File, maxSize: number, quality: number): Promise<string>` — returns base64 data URL
  - Uses OffscreenCanvas or regular Canvas to resize
  - Compresses to JPEG

**Files to modify:**
- `src/components/layout/header.tsx` — show user name + avatar in header:
  - If avatar set: show small circular image (32x32) next to "FocusBlock" title
  - If name set: show "Hi, {name}" or just replace "FocusBlock" with name
  - Keep it subtle — don't clutter the header

- `src/app/settings/page.tsx` — add ProfileConfig at the top of settings page

- `src/lib/constants.ts` — add `STORAGE_KEYS.profile`

**Verify:** Upload a photo → appears in header as circle. Set name → header shows it. Refresh → persists. Upload a 5MB photo → gets compressed to ~100KB. Remove photo → default icon returns. Clear profile → name and avatar gone.

---

### 3.2 — Custom User-Uploaded Sounds (Max 5)

**What:** Users can upload their own ambient sounds from their device. Stored in IndexedDB (not localStorage — audio files are too large).

**Why IndexedDB:** localStorage has a ~5MB limit. A single audio file can be 3-5MB. IndexedDB supports hundreds of MB. We'll use a thin wrapper to keep it simple.

**Files to create:**
- `src/lib/sound-db.ts` — IndexedDB wrapper for custom sounds:
  ```typescript
  interface CustomSound {
    id: string;
    name: string;
    dataUrl: string;  // base64 audio data URL
    sizeBytes: number;
    createdAt: string;
  }
  ```
  - `openDB()`: opens/creates "focusblock_sounds" database, version 1, object store "sounds"
  - `getAllSounds(): Promise<CustomSound[]>`
  - `addSound(sound: CustomSound): Promise<void>` — reject if count >= 5
  - `deleteSound(id: string): Promise<void>`
  - Max file size per sound: 10MB
  - Max total sounds: 5

- `src/components/settings/custom-sounds.tsx` — UI component:
  - List of uploaded sounds with name, size, play preview button, delete button
  - "Upload Sound" button (disabled if 5 sounds already)
  - File picker: accept="audio/*" (.mp3, .wav, .ogg, .m4a)
  - On upload: read file as base64 data URL, validate size (< 10MB), prompt for name, save to IndexedDB
  - Show total storage used: "3/5 sounds (12.4 MB)"
  - Preview button: plays a 10-second clip of the sound

**Files to modify:**
- `src/hooks/use-audio.ts` — update `AmbientSound` type and `playAmbient`:
  - Current `AmbientSound` type: `"none" | "lofi" | "rain" | "whitenoise" | "cafe"`
  - New: `"none" | "lofi" | "rain" | "whitenoise" | "cafe" | "custom:{id}"`
  - When sound starts with "custom:", load the base64 data URL from IndexedDB and create an Audio element from it

- `src/components/ambient/ambient-player.tsx` — update sound selector:
  - Load custom sounds from IndexedDB on mount
  - Show them in the dropdown below the built-in sounds, separated by a divider
  - Label: custom sound name set by user

- `src/app/settings/page.tsx` — add CustomSounds component in settings

**Verify:** Upload an MP3 → appears in settings list. Play preview → hear it. Select it in ambient player → plays during focus. Upload 5 sounds → "Upload" button disabled. Delete one → can upload again. Refresh → sounds persist (IndexedDB). Upload 15MB file → rejected with error message.

---

## Phase 4: Focus Mode

### 4.1 — Fullscreen Focus Mode

**What:** A distraction-free mode that shows only the timer, current task, and a minimal control. Hides the header, navbar, sessions list, and everything else.

**Files to create:**
- `src/components/timer/fullscreen-mode.tsx` — overlay component:
  - Fixed fullscreen overlay (z-50, bg-background, covers everything including navbar)
  - Center: TimerDisplay (larger size — increase SVG radius)
  - Below timer: current task text
  - Below task: minimal controls (pause/resume only)
  - Bottom-right corner: "Exit Fullscreen" button (small, subtle)
  - Optional: ambient sound indicator (small icon showing what's playing)
  - Animations: fade-in on enter, fade-out on exit
  - Use Fullscreen API (`document.documentElement.requestFullscreen()`) if available on the device — graceful fallback to CSS-only fullscreen if not supported

**Files to modify:**
- `src/components/timer/timer-controls.tsx` — add a "Focus Mode" button:
  - Small button with Maximize icon, placed next to existing controls
  - Only visible when timer is running or in a non-idle phase

- `src/app/page.tsx` — add state for `showFullscreen`, render `FullscreenMode` conditionally
  - Pass timer state and controls to FullscreenMode

**Verify:** Start a focus session → tap "Focus Mode" button → fullscreen overlay appears. Timer continues. Pause/resume works. Tap "Exit" → returns to normal view. Timer state is unchanged. On mobile: tapping browser back button should exit fullscreen mode.

---

## Phase 5: PWA Deployment

### 5.1 — Service Worker for Offline Support

**What:** Add a service worker so the app works fully offline. Timer, sessions, settings — everything functions without internet after first load.

**Approach:** Use `next-pwa` or manual service worker since Serwist had issues. Simpler approach: write a manual service worker.

**Files to create:**
- `public/sw.js` — service worker:
  - On install: precache the app shell (HTML, CSS, JS, icons, manifest)
  - On fetch: cache-first strategy for static assets, network-first for navigation
  - Cache sound files on first use (CacheFirst strategy)
  - Skip waiting and claim clients on activate

- `src/lib/register-sw.ts` — service worker registration:
  - Register `/sw.js` on app load
  - Handle updates (show "New version available" toast if needed)

**Files to modify:**
- `src/app/layout.tsx` — import and call SW registration in a client component wrapper

**Verify:** Load app → check DevTools > Application > Service Workers (registered). Go offline (DevTools > Network > Offline) → app still loads, timer works, sessions save. Go back online → no issues.

---

### 5.2 — Static Export for Deployment

**What:** Configure Next.js for static export so the app can be deployed to any static hosting (Vercel, Netlify, GitHub Pages).

**Files to modify:**
- `next.config.js` — add `output: 'export'` and `images: { unoptimized: true }`

**Verify:** Run `npx next build` → generates `out/` directory. Serve with `npx serve out` → app works. All pages load. Timer works. Navigation works.

---

### 5.3 — Deploy to Vercel (Free)

**What:** Deploy to Vercel for free HTTPS hosting + shareable link.

**Steps:**
1. Initialize git repo: `git init && git add . && git commit`
2. Push to GitHub
3. Connect to Vercel (free tier)
4. Auto-deploy on push

**Verify:** Visit the Vercel URL → app loads. Install as PWA on mobile → works. Two different users on different phones → each has their own data (localStorage is per-device). Share link with someone → they get a fresh app with no data.

---

## Phase 6: Cleanup

### 6.1 — Remove Development-Only Features

- Remove "Load Demo Data" button from settings (keep "Clear All Data")
- Remove `src/lib/seed-data.ts`
- Clean up any console.log statements

### 6.2 — Polish

- Test all features on mobile (375px width)
- Verify dark/light theme works across all new components
- Ensure all new dialogs/modals are mobile-friendly (full-width on small screens)
- Test PWA install flow on Android Chrome and iOS Safari

---

## New File Structure (additions only)

```
src/
├── stores/
│   ├── preset-store.ts          # NEW — timer presets
│   └── profile-store.ts         # NEW — user profile
├── components/
│   ├── timer/
│   │   └── fullscreen-mode.tsx  # NEW — fullscreen focus
│   └── settings/
│       ├── preset-manager.tsx   # NEW — preset management UI
│       ├── profile-config.tsx   # NEW — name + avatar
│       └── custom-sounds.tsx    # NEW — upload sounds UI
├── lib/
│   ├── export.ts                # NEW — JSON/CSV export
│   ├── image-utils.ts           # NEW — image resize/compress
│   ├── sound-db.ts              # NEW — IndexedDB wrapper for sounds
│   └── register-sw.ts           # NEW — service worker registration
public/
└── sw.js                        # NEW — service worker
```

---

## Data Storage Summary

| Data | Storage | Size Limit |
|------|---------|-----------|
| Settings | localStorage | ~1KB |
| Sessions | localStorage | ~200B/session, safe for years |
| Streaks | localStorage | ~100B |
| Presets | localStorage | ~2KB for 10 presets |
| User Profile | localStorage | Name ~100B, Avatar ~100KB |
| Custom Sounds | IndexedDB | Max 5 files, max 10MB each = 50MB total |

---

## Implementation Order

1. **Phase 1** (Quick wins) → daily goal, tab title, data export
2. **Phase 2** (Timer flexibility) → custom duration, presets, estimation
3. **Phase 3** (Personalization) → profile, custom sounds
4. **Phase 4** (Focus mode) → fullscreen
5. **Phase 5** (PWA deployment) → service worker, static export, deploy
6. **Phase 6** (Cleanup) → remove dev tools, polish

Each phase is independently deployable. Test after each phase before moving to the next.
