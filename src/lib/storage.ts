import type { AppData } from "./types";
import { createEmptyData, createSampleData } from "./sample-data";

export const STORAGE_KEY = "haven-productivity-v1";

/**
 * Thin persistence layer. Swap `loadData` / `saveData` for API calls later
 * without rewriting feature components.
 */
export function loadData(): AppData {
  if (typeof window === "undefined") {
    return createEmptyData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const sample = createSampleData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
      return sample;
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return normalizeData(parsed);
  } catch (error) {
    console.error("Failed to load local data", error);
    throw new Error("Could not read saved data from local storage.");
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save local data", error);
    throw new Error("Could not save data to local storage.");
  }
}

export function resetToSample(): AppData {
  const sample = createSampleData();
  saveData(sample);
  return sample;
}

export function clearAllData(): AppData {
  const empty = createEmptyData();
  saveData(empty);
  return empty;
}

function normalizeData(parsed: Partial<AppData>): AppData {
  const empty = createEmptyData();
  return {
    notes: Array.isArray(parsed.notes) ? parsed.notes : empty.notes,
    events: Array.isArray(parsed.events) ? parsed.events : empty.events,
    reminders: Array.isArray(parsed.reminders)
      ? parsed.reminders
      : empty.reminders,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : empty.tasks,
    lists:
      Array.isArray(parsed.lists) && parsed.lists.length > 0
        ? parsed.lists
        : empty.lists,
    bookmarks: Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks
      : empty.bookmarks,
  };
}
