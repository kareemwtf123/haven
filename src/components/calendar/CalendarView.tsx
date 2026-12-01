"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useMobileMenu } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/lib/store";
import {
  formatMonthYear,
  formatTime,
  formatWeekRange,
  fromLocalDateTime,
  isSameMonth,
  isToday,
  isWithinDay,
  monthGrid,
  shiftDay,
  shiftMonth,
  shiftWeek,
  toDate,
  toLocalInputDateTime,
  weekDays,
  formatLongDate,
  isDueOnDay,
} from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { CalendarEvent } from "@/lib/types";
import { addHours } from "date-fns";
import { CalendarDays } from "lucide-react";

type CalMode = "month" | "week" | "day";

export function CalendarView() {
  const { data, createEvent, updateEvent, deleteEvent } = useStore();
  const openMenu = useMobileMenu();
  const [mode, setMode] = useState<CalMode>("month");
  const [anchor, setAnchor] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState(toLocalInputDateTime(new Date()));
  const [end, setEnd] = useState(
    toLocalInputDateTime(addHours(new Date(), 1))
  );

  const days = useMemo(() => {
    if (mode === "month") return monthGrid(anchor);
    if (mode === "week") return weekDays(anchor);
    return [anchor];
  }, [mode, anchor]);

  const heading =
    mode === "month"
      ? formatMonthYear(anchor)
      : mode === "week"
        ? formatWeekRange(anchor)
        : formatLongDate(anchor);

  const openCreate = (day?: Date) => {
    const base = day ?? new Date();
    const s = new Date(base);
    s.setHours(9, 0, 0, 0);
    setEditing(null);
    setTitle("");
    setDescription("");
    setStart(toLocalInputDateTime(s));
    setEnd(toLocalInputDateTime(addHours(s, 1)));
    setModalOpen(true);
  };

  const openEdit = (event: CalendarEvent) => {
    setEditing(event);
    setTitle(event.title);
    setDescription(event.description);
    setStart(toLocalInputDateTime(event.start));
    setEnd(toLocalInputDateTime(event.end));
    setModalOpen(true);
  };

  const save = () => {
    if (!title.trim()) return;
    if (editing) {
      updateEvent(editing.id, {
        title: title.trim(),
        description,
        start: fromLocalDateTime(start),
        end: fromLocalDateTime(end),
      });
    } else {
      createEvent({
        title: title.trim(),
        description,
        start: fromLocalDateTime(start),
        end: fromLocalDateTime(end),
      });
    }
    setModalOpen(false);
  };

  const navigate = (delta: number) => {
    if (mode === "month") setAnchor(shiftMonth(anchor, delta));
    else if (mode === "week") setAnchor(shiftWeek(anchor, delta));
    else setAnchor(shiftDay(anchor, delta));
  };

  const dayItems = useMemo(() => {
    return days.map((day) => ({
      day,
      events: data.events
        .filter((e) => isWithinDay(e.start, e.end, day))
        .sort(
          (a, b) => toDate(a.start).getTime() - toDate(b.start).getTime()
        ),
      tasks: data.tasks.filter(
        (t) => !t.completed && isDueOnDay(t.dueDate, day)
      ),
    }));
  }, [days, data.events, data.tasks]);

  return (
    <>
      <Header
        title="Calendar"
        subtitle={heading}
        onMenuClick={openMenu}
        actions={
          <Button variant="secondary" onClick={() => openCreate()}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New event</span>
          </Button>
        }
      />

      <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="icon"
              onClick={() => navigate(-1)}
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAnchor(new Date())}
            >
              Today
            </Button>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => navigate(1)}
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex gap-1.5 rounded-full bg-white/40 p-1">
            {(["month", "week", "day"] as CalMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition-colors",
                  mode === m
                    ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                    : "text-[var(--ink-soft)]"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {mode === "month" ? (
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-white/70 bg-white/65 shadow-[var(--shadow-soft)]">
            <div className="grid grid-cols-7 border-b border-white/50 bg-white/40">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div
                  key={d}
                  className="px-2 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]"
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 auto-rows-[minmax(110px,1fr)]">
              {dayItems.map(({ day, events, tasks }) => (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => openCreate(day)}
                  className={cn(
                    "min-h-[110px] border-b border-r border-white/40 p-2 text-left transition-colors hover:bg-white/50",
                    !isSameMonth(day, anchor) && "bg-white/20 text-[var(--ink-faint)]"
                  )}
                >
                  <span
                    className={cn(
                      "mb-1 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium",
                      isToday(day) &&
                        "bg-[var(--accent)] text-white"
                    )}
                  >
                    {day.getDate()}
                  </span>
                  <div className="space-y-1">
                    {events.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className="truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium text-white"
                        style={{
                          background: event.color || "var(--accent)",
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(event);
                        }}
                      >
                        {event.title}
                      </div>
                    ))}
                    {tasks.slice(0, 1).map((task) => (
                      <div
                        key={task.id}
                        className="truncate rounded-md bg-[var(--warn-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--warn)]"
                      >
                        Task · {task.title}
                      </div>
                    ))}
                    {events.length + tasks.length > 3 ? (
                      <p className="px-1 text-[10px] text-[var(--ink-muted)]">
                        +{events.length + tasks.length - 3} more
                      </p>
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-4",
              mode === "week" ? "md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" : ""
            )}
          >
            {dayItems.map(({ day, events, tasks }) => (
              <section
                key={day.toISOString()}
                className="rounded-[var(--radius-card)] border border-white/70 bg-white/65 p-4 shadow-[var(--shadow-soft)]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg text-[var(--ink)]">
                      {formatLongDate(day)}
                    </h3>
                    {isToday(day) ? (
                      <p className="text-xs font-medium text-[var(--accent)]">
                        Today
                      </p>
                    ) : null}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openCreate(day)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {events.length === 0 && tasks.length === 0 ? (
                  <EmptyState
                    icon={<CalendarDays className="h-5 w-5" />}
                    title="Open day"
                    description="No events or due tasks on this day."
                    actionLabel="Add event"
                    onAction={() => openCreate(day)}
                  />
                ) : (
                  <div className="space-y-2">
                    {events.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => openEdit(event)}
                        className="flex w-full items-start gap-3 rounded-2xl border border-white/70 bg-white/50 px-3 py-3 text-left transition-colors hover:bg-white/80"
                      >
                        <span
                          className="mt-1 h-8 w-1 rounded-full"
                          style={{
                            background: event.color || "var(--accent)",
                          }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-[var(--ink)]">
                            {event.title}
                          </span>
                          <span className="mt-0.5 block text-sm text-[var(--ink-muted)]">
                            {formatTime(event.start)} – {formatTime(event.end)}
                          </span>
                          {event.description ? (
                            <span className="mt-1 block line-clamp-2 text-sm text-[var(--ink-soft)]">
                              {event.description}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    ))}
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--peach-soft)] px-3 py-3"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--warn)]">
                          Task due
                        </p>
                        <p className="mt-1 font-medium text-[var(--ink)]">
                          {task.title}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit event" : "New event"}
        footer={
          <>
            {editing ? (
              <Button
                variant="danger"
                className="mr-auto"
                onClick={() => {
                  deleteEvent(editing.id);
                  setModalOpen(false);
                }}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            ) : null}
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
          <Field label="Title" htmlFor="event-title">
            <Input
              id="event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts" htmlFor="event-start">
              <Input
                id="event-start"
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Field>
            <Field label="Ends" htmlFor="event-end">
              <Input
                id="event-end"
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Description" htmlFor="event-desc">
            <Textarea
              id="event-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
        </div>
      </Modal>
    </>
  );
}
