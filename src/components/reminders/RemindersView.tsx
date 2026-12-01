"use client";

import { useMemo, useState } from "react";
import { Bell, Plus, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useMobileMenu } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/lib/store";
import {
  formatDateTime,
  fromLocalDateTime,
  toDate,
  toLocalInputDateTime,
} from "@/lib/dates";
import type { Reminder, RepeatRule } from "@/lib/types";
import { cn } from "@/lib/utils";

export function RemindersView() {
  const {
    data,
    createReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
  } = useStore();
  const openMenu = useMobileMenu();
  const [showCompleted, setShowCompleted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [datetime, setDatetime] = useState(toLocalInputDateTime(new Date()));
  const [repeat, setRepeat] = useState<RepeatRule>("none");

  const reminders = useMemo(() => {
    return data.reminders
      .filter((r) => (showCompleted ? true : !r.completed))
      .sort(
        (a, b) => toDate(a.datetime).getTime() - toDate(b.datetime).getTime()
      );
  }, [data.reminders, showCompleted]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setNotes("");
    setDatetime(toLocalInputDateTime(new Date()));
    setRepeat("none");
    setModalOpen(true);
  };

  const openEdit = (reminder: Reminder) => {
    setEditing(reminder);
    setTitle(reminder.title);
    setNotes(reminder.notes);
    setDatetime(toLocalInputDateTime(reminder.datetime));
    setRepeat(reminder.repeat);
    setModalOpen(true);
  };

  const save = () => {
    if (!title.trim()) return;
    if (editing) {
      updateReminder(editing.id, {
        title: title.trim(),
        notes,
        datetime: fromLocalDateTime(datetime),
        repeat,
      });
    } else {
      createReminder({
        title: title.trim(),
        notes,
        datetime: fromLocalDateTime(datetime),
        repeat,
      });
    }
    setModalOpen(false);
  };

  return (
    <>
      <Header
        title="Reminders"
        subtitle={`${reminders.length} ${showCompleted ? "" : "open "}reminder${reminders.length === 1 ? "" : "s"}`}
        onMenuClick={openMenu}
        actions={
          <Button variant="secondary" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add reminder</span>
          </Button>
        }
      />

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCompleted(false)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium",
              !showCompleted
                ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                : "bg-white/45 text-[var(--ink-soft)]"
            )}
          >
            Open
          </button>
          <button
            type="button"
            onClick={() => setShowCompleted(true)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm font-medium",
              showCompleted
                ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                : "bg-white/45 text-[var(--ink-soft)]"
            )}
          >
            All
          </button>
        </div>

        {reminders.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title="No reminders"
            description="Add time-based nudges with optional repeat rules."
            actionLabel="Add reminder"
            onAction={openCreate}
          />
        ) : (
          <ul className="mx-auto max-w-3xl space-y-2">
            {reminders.map((reminder) => (
              <li
                key={reminder.id}
                className="flex items-start gap-3 rounded-[18px] border border-white/70 bg-white/70 px-4 py-4 shadow-[var(--shadow-soft)] transition-colors hover:bg-white/90"
              >
                <Checkbox
                  checked={reminder.completed}
                  onChange={() => toggleReminder(reminder.id)}
                  label={`Complete ${reminder.title}`}
                  className="mt-1"
                />
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => openEdit(reminder)}
                >
                  <p
                    className={cn(
                      "font-medium text-[var(--ink)]",
                      reminder.completed &&
                        "text-[var(--ink-muted)] line-through"
                    )}
                  >
                    {reminder.title}
                  </p>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">
                    {formatDateTime(reminder.datetime)}
                    {reminder.repeat !== "none"
                      ? ` · ${reminder.repeat}`
                      : ""}
                  </p>
                  {reminder.notes ? (
                    <p className="mt-2 text-sm text-[var(--ink-soft)]">
                      {reminder.notes}
                    </p>
                  ) : null}
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${reminder.title}`}
                  onClick={() => deleteReminder(reminder.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit reminder" : "New reminder"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} disabled={!title.trim()}>
              {editing ? "Save" : "Create"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title" htmlFor="rem-title">
            <Input
              id="rem-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date & time" htmlFor="rem-dt">
              <Input
                id="rem-dt"
                type="datetime-local"
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
              />
            </Field>
            <Field label="Repeat" htmlFor="rem-repeat">
              <Select
                id="rem-repeat"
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
          <Field label="Notes" htmlFor="rem-notes">
            <Textarea
              id="rem-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        </div>
      </Modal>
    </>
  );
}
