"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isDueToday, isWithinDay, toDate } from "./dates";
import { clearAllData, loadData, resetToSample, saveData } from "./storage";
import type {
  AppData,
  Bookmark,
  CalendarEvent,
  Note,
  QuickAddType,
  Reminder,
  SearchResult,
  Task,
  TaskList,
  ViewId,
} from "./types";
import { createId, matchesQuery, normalizeUrl, nowIso, uniqueTags } from "./utils";

interface StoreContextValue {
  data: AppData;
  ready: boolean;
  error: string | null;
  clearError: () => void;
  activeView: ViewId;
  setActiveView: (view: ViewId) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickAddOpen: boolean;
  quickAddType: QuickAddType;
  openQuickAdd: (type?: QuickAddType) => void;
  closeQuickAdd: () => void;
  search: (query: string) => SearchResult[];
  // Notes
  createNote: (input: Partial<Note> & { title: string }) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  // Events
  createEvent: (
    input: Partial<CalendarEvent> & { title: string; start: string; end: string }
  ) => CalendarEvent;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  // Reminders
  createReminder: (
    input: Partial<Reminder> & { title: string; datetime: string }
  ) => Reminder;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  toggleReminder: (id: string) => void;
  // Tasks
  createTask: (input: Partial<Task> & { title: string }) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  createList: (name: string) => TaskList;
  // Bookmarks
  createBookmark: (
    input: Partial<Bookmark> & { title: string; url: string }
  ) => Bookmark;
  updateBookmark: (id: string, patch: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;
  // Meta
  resetSample: () => void;
  clearData: () => void;
  todaySummary: {
    events: CalendarEvent[];
    reminders: Reminder[];
    tasks: Task[];
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

function persist(next: AppData, setError: (msg: string | null) => void) {
  try {
    saveData(next);
    setError(null);
  } catch (err) {
    setError(err instanceof Error ? err.message : "Failed to save.");
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ViewId>("today");
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<QuickAddType>("note");

  useEffect(() => {
    let cancelled = false;
    const hydrate = () => {
      if (cancelled) return;
      try {
        setData(loadData());
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data.");
        setData(clearAllData());
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    // Defer so hydration from localStorage is not a sync render cascade.
    const id = window.setTimeout(hydrate, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, []);

  const update = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      persist(next, setError);
      return next;
    });
  }, []);

  const openQuickAdd = useCallback((type: QuickAddType = "note") => {
    setQuickAddType(type);
    setQuickAddOpen(true);
  }, []);

  const closeQuickAdd = useCallback(() => setQuickAddOpen(false), []);
  const clearError = useCallback(() => setError(null), []);

  const createNote = useCallback(
    (input: Partial<Note> & { title: string }) => {
      const stamp = nowIso();
      const note: Note = {
        id: createId("note"),
        title: input.title.trim() || "Untitled note",
        content: input.content ?? "",
        tags: uniqueTags(input.tags ?? []),
        favorite: input.favorite ?? false,
        createdAt: stamp,
        updatedAt: stamp,
      };
      update((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
      return note;
    },
    [update]
  );

  const updateNote = useCallback(
    (id: string, patch: Partial<Note>) => {
      update((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id
            ? {
                ...n,
                ...patch,
                tags: patch.tags ? uniqueTags(patch.tags) : n.tags,
                updatedAt: nowIso(),
              }
            : n
        ),
      }));
    },
    [update]
  );

  const deleteNote = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
    },
    [update]
  );

  const createEvent = useCallback(
    (
      input: Partial<CalendarEvent> & {
        title: string;
        start: string;
        end: string;
      }
    ) => {
      const stamp = nowIso();
      const event: CalendarEvent = {
        id: createId("event"),
        title: input.title.trim() || "Untitled event",
        description: input.description ?? "",
        start: input.start,
        end: input.end,
        allDay: input.allDay ?? false,
        color: input.color ?? "#1f8a7e",
        createdAt: stamp,
        updatedAt: stamp,
      };
      update((prev) => ({ ...prev, events: [event, ...prev.events] }));
      return event;
    },
    [update]
  );

  const updateEvent = useCallback(
    (id: string, patch: Partial<CalendarEvent>) => {
      update((prev) => ({
        ...prev,
        events: prev.events.map((e) =>
          e.id === id ? { ...e, ...patch, updatedAt: nowIso() } : e
        ),
      }));
    },
    [update]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
      }));
    },
    [update]
  );

  const createReminder = useCallback(
    (input: Partial<Reminder> & { title: string; datetime: string }) => {
      const stamp = nowIso();
      const reminder: Reminder = {
        id: createId("reminder"),
        title: input.title.trim() || "Untitled reminder",
        notes: input.notes ?? "",
        datetime: input.datetime,
        repeat: input.repeat ?? "none",
        completed: input.completed ?? false,
        createdAt: stamp,
        updatedAt: stamp,
      };
      update((prev) => ({
        ...prev,
        reminders: [reminder, ...prev.reminders],
      }));
      return reminder;
    },
    [update]
  );

  const updateReminder = useCallback(
    (id: string, patch: Partial<Reminder>) => {
      update((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === id ? { ...r, ...patch, updatedAt: nowIso() } : r
        ),
      }));
    },
    [update]
  );

  const deleteReminder = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== id),
      }));
    },
    [update]
  );

  const toggleReminder = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === id
            ? { ...r, completed: !r.completed, updatedAt: nowIso() }
            : r
        ),
      }));
    },
    [update]
  );

  const createTask = useCallback(
    (input: Partial<Task> & { title: string }) => {
      const stamp = nowIso();
      const listId =
        input.listId ||
        (data?.lists[0]?.id ?? createId("list"));
      const task: Task = {
        id: createId("task"),
        title: input.title.trim() || "Untitled task",
        notes: input.notes ?? "",
        dueDate: input.dueDate ?? null,
        priority: input.priority ?? "medium",
        tags: uniqueTags(input.tags ?? []),
        completed: input.completed ?? false,
        listId,
        createdAt: stamp,
        updatedAt: stamp,
      };
      update((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
      return task;
    },
    [data?.lists, update]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                ...patch,
                tags: patch.tags ? uniqueTags(patch.tags) : t.tags,
                updatedAt: nowIso(),
              }
            : t
        ),
      }));
    },
    [update]
  );

  const deleteTask = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
    },
    [update]
  );

  const toggleTask = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? { ...t, completed: !t.completed, updatedAt: nowIso() }
            : t
        ),
      }));
    },
    [update]
  );

  const createList = useCallback(
    (name: string) => {
      const list: TaskList = {
        id: createId("list"),
        name: name.trim() || "New list",
        createdAt: nowIso(),
      };
      update((prev) => ({ ...prev, lists: [...prev.lists, list] }));
      return list;
    },
    [update]
  );

  const createBookmark = useCallback(
    (input: Partial<Bookmark> & { title: string; url: string }) => {
      const stamp = nowIso();
      const bookmark: Bookmark = {
        id: createId("bookmark"),
        title: input.title.trim() || "Untitled bookmark",
        url: normalizeUrl(input.url),
        description: input.description ?? "",
        tags: uniqueTags(input.tags ?? []),
        createdAt: stamp,
        updatedAt: stamp,
      };
      update((prev) => ({
        ...prev,
        bookmarks: [bookmark, ...prev.bookmarks],
      }));
      return bookmark;
    },
    [update]
  );

  const updateBookmark = useCallback(
    (id: string, patch: Partial<Bookmark>) => {
      update((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.map((b) =>
          b.id === id
            ? {
                ...b,
                ...patch,
                url: patch.url ? normalizeUrl(patch.url) : b.url,
                tags: patch.tags ? uniqueTags(patch.tags) : b.tags,
                updatedAt: nowIso(),
              }
            : b
        ),
      }));
    },
    [update]
  );

  const deleteBookmark = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.id !== id),
      }));
    },
    [update]
  );

  const resetSample = useCallback(() => {
    try {
      const sample = resetToSample();
      setData(sample);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset.");
    }
  }, []);

  const clearDataFn = useCallback(() => {
    try {
      const empty = clearAllData();
      setData(empty);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to clear data.");
    }
  }, []);

  const search = useCallback(
    (query: string): SearchResult[] => {
      if (!data || !query.trim()) return [];
      const results: SearchResult[] = [];

      for (const note of data.notes) {
        if (matchesQuery(query, note.title, note.content, note.tags)) {
          results.push({
            id: note.id,
            type: "note",
            title: note.title,
            subtitle: note.tags.join(" · ") || "Note",
            href: "/notes",
          });
        }
      }
      for (const event of data.events) {
        if (matchesQuery(query, event.title, event.description)) {
          results.push({
            id: event.id,
            type: "event",
            title: event.title,
            subtitle: "Event",
            href: "/calendar",
          });
        }
      }
      for (const reminder of data.reminders) {
        if (matchesQuery(query, reminder.title, reminder.notes)) {
          results.push({
            id: reminder.id,
            type: "reminder",
            title: reminder.title,
            subtitle: "Reminder",
            href: "/reminders",
          });
        }
      }
      for (const task of data.tasks) {
        if (matchesQuery(query, task.title, task.notes, task.tags)) {
          results.push({
            id: task.id,
            type: "task",
            title: task.title,
            subtitle: task.completed ? "Completed task" : "Task",
            href: "/tasks",
          });
        }
      }
      for (const bookmark of data.bookmarks) {
        if (
          matchesQuery(
            query,
            bookmark.title,
            bookmark.url,
            bookmark.description,
            bookmark.tags
          )
        ) {
          results.push({
            id: bookmark.id,
            type: "bookmark",
            title: bookmark.title,
            subtitle: bookmark.url,
            href: "/bookmarks",
          });
        }
      }
      return results.slice(0, 20);
    },
    [data]
  );

  const todaySummary = useMemo(() => {
    if (!data) {
      return { events: [], reminders: [], tasks: [] };
    }
    const today = new Date();
    return {
      events: data.events
        .filter((e) => isWithinDay(e.start, e.end, today))
        .sort((a, b) => toDate(a.start).getTime() - toDate(b.start).getTime()),
      reminders: data.reminders
        .filter((r) => !r.completed && isDueToday(r.datetime))
        .sort(
          (a, b) =>
            toDate(a.datetime).getTime() - toDate(b.datetime).getTime()
        ),
      tasks: data.tasks
        .filter((t) => !t.completed && isDueToday(t.dueDate))
        .sort((a, b) => {
          const order = { high: 0, medium: 1, low: 2 };
          return order[a.priority] - order[b.priority];
        }),
    };
  }, [data]);

  const value = useMemo<StoreContextValue | null>(() => {
    if (!data) return null;
    return {
      data,
      ready,
      error,
      clearError,
      activeView,
      setActiveView,
      searchOpen,
      setSearchOpen,
      quickAddOpen,
      quickAddType,
      openQuickAdd,
      closeQuickAdd,
      search,
      createNote,
      updateNote,
      deleteNote,
      createEvent,
      updateEvent,
      deleteEvent,
      createReminder,
      updateReminder,
      deleteReminder,
      toggleReminder,
      createTask,
      updateTask,
      deleteTask,
      toggleTask,
      createList,
      createBookmark,
      updateBookmark,
      deleteBookmark,
      resetSample,
      clearData: clearDataFn,
      todaySummary,
    };
  }, [
    data,
    ready,
    error,
    clearError,
    activeView,
    searchOpen,
    quickAddOpen,
    quickAddType,
    openQuickAdd,
    closeQuickAdd,
    search,
    createNote,
    updateNote,
    deleteNote,
    createEvent,
    updateEvent,
    deleteEvent,
    createReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    createList,
    createBookmark,
    updateBookmark,
    deleteBookmark,
    resetSample,
    clearDataFn,
    todaySummary,
  ]);

  if (!value) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--ink-muted)]">
        Loading your workspace…
      </div>
    );
  }

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
