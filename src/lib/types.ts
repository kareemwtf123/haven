export type Priority = "low" | "medium" | "high";

export type RepeatRule = "none" | "daily" | "weekly" | "monthly";

export type ViewId =
  | "today"
  | "notes"
  | "calendar"
  | "reminders"
  | "tasks"
  | "bookmarks";

export type QuickAddType = "note" | "task" | "reminder" | "event" | "bookmark";

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  allDay: boolean;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  notes: string;
  datetime: string;
  repeat: RepeatRule;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskList {
  id: string;
  name: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  dueDate: string | null;
  priority: Priority;
  tags: string[];
  completed: boolean;
  listId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  notes: Note[];
  events: CalendarEvent[];
  reminders: Reminder[];
  tasks: Task[];
  lists: TaskList[];
  bookmarks: Bookmark[];
}

export type EntityType =
  | "note"
  | "event"
  | "reminder"
  | "task"
  | "bookmark"
  | "list";

export interface SearchResult {
  id: string;
  type: EntityType;
  title: string;
  subtitle?: string;
  href: string;
}
