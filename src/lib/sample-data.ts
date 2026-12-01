import { addDays, addHours, setHours, setMinutes, startOfDay } from "date-fns";
import type { AppData } from "./types";
import { createId, nowIso } from "./utils";

function at(hours: number, minutes = 0, dayOffset = 0): string {
  const base = addDays(startOfDay(new Date()), dayOffset);
  return setMinutes(setHours(base, hours), minutes).toISOString();
}

export function createSampleData(): AppData {
  const stamp = nowIso();
  const inboxId = createId("list");
  const personalId = createId("list");
  const workId = createId("list");

  return {
    lists: [
      { id: inboxId, name: "Inbox", createdAt: stamp },
      { id: personalId, name: "Personal", createdAt: stamp },
      { id: workId, name: "Work", createdAt: stamp },
    ],
    notes: [
      {
        id: createId("note"),
        title: "Weekend reset ritual",
        content:
          "## Morning\n- Clear desk\n- Review calendar\n- Pick 3 priorities\n\n## Evening\nWrite a short note about what felt good this week.",
        tags: ["ritual", "wellness"],
        favorite: true,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("note"),
        title: "Book ideas to explore",
        content:
          "- Deep Work\n- Four Thousand Weeks\n- The Creative Act\n\nStart with one chapter a night.",
        tags: ["reading"],
        favorite: false,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("note"),
        title: "Kitchen project notes",
        content:
          "Measure counter for open shelves.\nPrefer warm wood + soft matte hardware.\nBudget soft target: under $400.",
        tags: ["home", "projects"],
        favorite: false,
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
    events: [
      {
        id: createId("event"),
        title: "Focus block",
        description: "Deep work on the dashboard polish.",
        start: at(9, 0, 0),
        end: at(11, 0, 0),
        allDay: false,
        color: "#1f8a7e",
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("event"),
        title: "Coffee with Maya",
        description: "Catch up at the corner cafe.",
        start: at(15, 30, 0),
        end: at(16, 30, 0),
        allDay: false,
        color: "#2A9D8F",
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("event"),
        title: "Team sync",
        description: "Weekly planning.",
        start: at(10, 0, 1),
        end: at(10, 45, 1),
        allDay: false,
        color: "#3D8B9F",
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("event"),
        title: "Farmers market",
        description: "",
        start: at(9, 0, 3),
        end: at(11, 0, 3),
        allDay: false,
        color: "#5FA88A",
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
    reminders: [
      {
        id: createId("reminder"),
        title: "Water plants",
        notes: "Kitchen herbs + living room fern.",
        datetime: at(18, 0, 0),
        repeat: "weekly",
        completed: false,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("reminder"),
        title: "Send invoice",
        notes: "Freelance project wrap-up.",
        datetime: at(11, 0, 0),
        repeat: "none",
        completed: false,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("reminder"),
        title: "Call dentist",
        notes: "Schedule cleaning.",
        datetime: at(14, 0, 2),
        repeat: "none",
        completed: false,
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
    tasks: [
      {
        id: createId("task"),
        title: "Outline weekly priorities",
        notes: "Keep it to three outcomes.",
        dueDate: at(17, 0, 0),
        priority: "high",
        tags: ["planning"],
        completed: false,
        listId: personalId,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("task"),
        title: "Reply to design feedback",
        notes: "",
        dueDate: at(16, 0, 0),
        priority: "medium",
        tags: ["work"],
        completed: false,
        listId: workId,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("task"),
        title: "Buy oat milk",
        notes: "",
        dueDate: null,
        priority: "low",
        tags: ["errands"],
        completed: false,
        listId: inboxId,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("task"),
        title: "Backup photo library",
        notes: "External drive in the desk drawer.",
        dueDate: addHours(new Date(), 48).toISOString(),
        priority: "medium",
        tags: ["admin"],
        completed: false,
        listId: personalId,
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("task"),
        title: "Draft project proposal",
        notes: "Include timeline and scope.",
        dueDate: at(12, 0, -1),
        priority: "high",
        tags: ["work"],
        completed: true,
        listId: workId,
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
    bookmarks: [
      {
        id: createId("bookmark"),
        title: "Every Layout",
        url: "https://every-layout.dev",
        description: "Layout patterns that age well.",
        tags: ["design", "reference"],
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("bookmark"),
        title: "Date-fns docs",
        url: "https://date-fns.org/docs/Getting-Started",
        description: "Handy date helpers for the calendar views.",
        tags: ["dev"],
        createdAt: stamp,
        updatedAt: stamp,
      },
      {
        id: createId("bookmark"),
        title: "Calm productivity essay",
        url: "https://www.calnewport.com/blog/",
        description: "Ideas worth revisiting when the week feels noisy.",
        tags: ["reading", "focus"],
        createdAt: stamp,
        updatedAt: stamp,
      },
    ],
  };
}

export function createEmptyData(): AppData {
  const stamp = nowIso();
  return {
    notes: [],
    events: [],
    reminders: [],
    tasks: [],
    lists: [{ id: createId("list"), name: "Inbox", createdAt: stamp }],
    bookmarks: [],
  };
}
