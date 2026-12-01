"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addHours } from "date-fns";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { TagInput } from "@/components/ui/TagInput";
import { useStore } from "@/lib/store";
import type { Priority, QuickAddType, RepeatRule } from "@/lib/types";
import {
  fromLocalDateAndTime,
  fromLocalDateTime,
  toLocalInputDate,
  toLocalInputDateTime,
} from "@/lib/dates";
import { cn } from "@/lib/utils";

const types: Array<{ id: QuickAddType; label: string }> = [
  { id: "note", label: "Note" },
  { id: "task", label: "Task" },
  { id: "reminder", label: "Reminder" },
  { id: "event", label: "Event" },
  { id: "bookmark", label: "Bookmark" },
];

export function QuickAdd() {
  const { quickAddOpen, quickAddType, closeQuickAdd, openQuickAdd } = useStore();

  if (!quickAddOpen) return null;

  return (
    <QuickAddForm
      key={`${quickAddType}-${quickAddOpen}`}
      type={quickAddType}
      onTypeChange={openQuickAdd}
      onClose={closeQuickAdd}
    />
  );
}

function QuickAddForm({
  type,
  onTypeChange,
  onClose,
}: {
  type: QuickAddType;
  onTypeChange: (type: QuickAddType) => void;
  onClose: () => void;
}) {
  const {
    createNote,
    createTask,
    createReminder,
    createEvent,
    createBookmark,
    data,
  } = useStore();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [priority, setPriority] = useState<Priority>("medium");
  const [listId, setListId] = useState(data.lists[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(toLocalInputDate(new Date()));
  const [dueTime, setDueTime] = useState("17:00");
  const [datetime, setDatetime] = useState(toLocalInputDateTime(new Date()));
  const [repeat, setRepeat] = useState<RepeatRule>("none");
  const [start, setStart] = useState(toLocalInputDateTime(new Date()));
  const [end, setEnd] = useState(
    toLocalInputDateTime(addHours(new Date(), 1))
  );

  const canSubmit =
    type === "bookmark" ? Boolean(title.trim() && url.trim()) : Boolean(title.trim());

  const submit = () => {
    if (!canSubmit) return;

    switch (type) {
      case "note":
        createNote({ title, content, tags });
        router.push("/notes");
        break;
      case "task":
        createTask({
          title,
          notes: content,
          tags,
          priority,
          listId: listId || data.lists[0]?.id,
          dueDate: dueDate ? fromLocalDateAndTime(dueDate, dueTime) : null,
        });
        router.push("/tasks");
        break;
      case "reminder":
        createReminder({
          title,
          notes: content,
          datetime: fromLocalDateTime(datetime),
          repeat,
        });
        router.push("/reminders");
        break;
      case "event":
        createEvent({
          title,
          description: content,
          start: fromLocalDateTime(start),
          end: fromLocalDateTime(end),
        });
        router.push("/calendar");
        break;
      case "bookmark":
        createBookmark({ title, url, description: content, tags });
        router.push("/bookmarks");
        break;
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Quick add"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!canSubmit}>
            Create {types.find((t) => t.id === type)?.label}
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {types.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onTypeChange(item.id)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              type === item.id
                ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                : "bg-white/55 text-[var(--ink-soft)] hover:text-[var(--ink)]"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <Field label="Title" htmlFor="qa-title">
          <Input
            id="qa-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              type === "bookmark" ? "Bookmark title" : "What do you need?"
            }
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
          />
        </Field>

        {type === "bookmark" ? (
          <Field label="URL" htmlFor="qa-url">
            <Input
              id="qa-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
            />
          </Field>
        ) : null}

        {type === "task" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Due date" htmlFor="qa-due-date">
              <Input
                id="qa-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </Field>
            <Field label="Time" htmlFor="qa-due-time">
              <Input
                id="qa-due-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </Field>
            <Field label="Priority" htmlFor="qa-priority">
              <Select
                id="qa-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </Field>
            <Field label="List" htmlFor="qa-list">
              <Select
                id="qa-list"
                value={listId}
                onChange={(e) => setListId(e.target.value)}
              >
                {data.lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        ) : null}

        {type === "reminder" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date & time" htmlFor="qa-datetime">
              <Input
                id="qa-datetime"
                type="datetime-local"
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
              />
            </Field>
            <Field label="Repeat" htmlFor="qa-repeat">
              <Select
                id="qa-repeat"
                value={repeat}
                onChange={(e) => setRepeat(e.target.value as RepeatRule)}
              >
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </Field>
          </div>
        ) : null}

        {type === "event" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts" htmlFor="qa-start">
              <Input
                id="qa-start"
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Field>
            <Field label="Ends" htmlFor="qa-end">
              <Input
                id="qa-end"
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </Field>
          </div>
        ) : null}

        <Field
          label={
            type === "note"
              ? "Content"
              : type === "bookmark"
                ? "Description"
                : "Notes"
          }
          htmlFor="qa-content"
        >
          <Textarea
            id="qa-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === "note" ? "Write in Markdown…" : "Optional details"
            }
          />
        </Field>

        {type === "note" || type === "task" || type === "bookmark" ? (
          <Field label="Tags" htmlFor="qa-tags">
            <TagInput id="qa-tags" value={tags} onChange={setTags} />
          </Field>
        ) : null}
      </div>
    </Modal>
  );
}
