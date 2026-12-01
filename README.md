# Haven

A calm personal productivity workspace that brings **notes**, **calendar**, **reminders**, **tasks**, and **bookmarks** together in one place.

## Stack

- **Next.js** (App Router) + **React** + **TypeScript**
- **Tailwind CSS** for styling
- **date-fns** for calendar math
- **localStorage** persistence behind a thin data layer (`src/lib/storage.ts`) so a backend can replace it later

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Today** dashboard for events, due reminders, and tasks
- Full **CRUD** for notes, events, reminders, tasks, and bookmarks
- **Global search** (`⌘K` / `Ctrl+K`) and **quick add** (`⌘N` / `Ctrl+N`)
- Responsive shell with sidebar navigation and mobile drawer
- Sample content seeds on first visit

## Data

All data lives in the browser under the `haven-productivity-v1` localStorage key. Swap `loadData` / `saveData` in `src/lib/storage.ts` for API calls when you add a backend.
