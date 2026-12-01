"use client";

import Link from "next/link";
import {
  Bell,
  CalendarDays,
  CheckSquare,
  NotebookPen,
  Plus,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useMobileMenu } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { PriorityBadge, TagBadge } from "@/components/ui/Badge";
import { useStore } from "@/lib/store";
import { formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function TodayView() {
  const {
    todaySummary,
    data,
    openQuickAdd,
    toggleTask,
    toggleReminder,
    ready,
  } = useStore();
  const openMenu = useMobileMenu();

  const total =
    todaySummary.events.length +
    todaySummary.reminders.length +
    todaySummary.tasks.length;

  const favoriteNotes = data.notes.filter((n) => n.favorite).slice(0, 3);

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-[var(--ink-muted)]">
        Loading your day…
      </div>
    );
  }

  return (
    <>
      <Header
        title="Today"
        subtitle={
          total === 0
            ? "A clear day — add something when you're ready"
            : `${total} item${total === 1 ? "" : "s"} asking for attention`
        }
        onMenuClick={openMenu}
      />

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <section className="mb-8 overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(135deg,#1f8a7e_0%,#18756b_48%,#14665e_100%)] px-6 py-7 text-white shadow-[0_18px_40px_var(--accent-glow)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/95">
                <Sparkles className="h-3.5 w-3.5" />
                Focus mode
              </div>
              <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
                {total === 0 ? "Nothing urgent" : "Here's your day"}
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/80">
                Events, reminders, and tasks due today — kept in one calm place
                so you can move through them without switching apps.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                className="border-0 bg-white text-[var(--accent)] hover:bg-white/95"
                onClick={() => openQuickAdd("task")}
              >
                <Plus className="h-4 w-4" />
                Add task
              </Button>
              <Button
                variant="ghost"
                className="text-white hover:bg-white/15 hover:text-white"
                onClick={() => openQuickAdd("note")}
              >
                <NotebookPen className="h-4 w-4" />
                New note
              </Button>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <TodaySection
              title="Events"
              count={todaySummary.events.length}
              href="/calendar"
              icon={<CalendarDays className="h-4 w-4" />}
              empty="No events scheduled for today."
            >
              {todaySummary.events.map((event) => (
                <Link
                  key={event.id}
                  href="/calendar"
                  className="flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-white/70"
                >
                  <span
                    className="mt-1 h-8 w-1 rounded-full"
                    style={{ background: event.color || "var(--accent)" }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-[var(--ink)]">
                      {event.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-[var(--ink-muted)]">
                      {event.allDay
                        ? "All day"
                        : `${formatTime(event.start)} – ${formatTime(event.end)}`}
                    </span>
                  </span>
                </Link>
              ))}
            </TodaySection>

            <TodaySection
              title="Tasks due"
              count={todaySummary.tasks.length}
              href="/tasks"
              icon={<CheckSquare className="h-4 w-4" />}
              empty="No tasks due today. Enjoy the breathing room."
            >
              {todaySummary.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-white/70"
                >
                  <Checkbox
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    label={`Complete ${task.title}`}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "font-medium text-[var(--ink)]",
                        task.completed && "text-[var(--ink-muted)] line-through"
                      )}
                    >
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      {task.tags.map((tag) => (
                        <TagBadge key={tag}>{tag}</TagBadge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </TodaySection>
          </div>

          <div className="space-y-6">
            <TodaySection
              title="Reminders"
              count={todaySummary.reminders.length}
              href="/reminders"
              icon={<Bell className="h-4 w-4" />}
              empty="No reminders for today."
            >
              {todaySummary.reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-white/70"
                >
                  <Checkbox
                    checked={reminder.completed}
                    onChange={() => toggleReminder(reminder.id)}
                    label={`Complete ${reminder.title}`}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[var(--ink)]">
                      {reminder.title}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--ink-muted)]">
                      {formatTime(reminder.datetime)}
                      {reminder.repeat !== "none"
                        ? ` · repeats ${reminder.repeat}`
                        : ""}
                    </p>
                  </div>
                </div>
              ))}
            </TodaySection>

            <section className="rounded-[var(--radius-card)] border border-white/60 bg-white/55 p-4 shadow-[var(--shadow-soft)] sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg text-[var(--ink)]">
                  Favorite notes
                </h3>
                <Link
                  href="/notes"
                  className="text-sm font-medium text-[var(--accent)] hover:underline"
                >
                  Open notes
                </Link>
              </div>
              {favoriteNotes.length === 0 ? (
                <p className="py-6 text-sm text-[var(--ink-muted)]">
                  Star a note to keep it close.
                </p>
              ) : (
                <ul className="space-y-2">
                  {favoriteNotes.map((note) => (
                    <li key={note.id}>
                      <Link
                        href="/notes"
                        className="block rounded-2xl px-3 py-3 transition-colors hover:bg-white/70"
                      >
                        <p className="font-medium text-[var(--ink)]">
                          {note.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-muted)]">
                          {note.content || "Empty note"}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

function TodaySection({
  title,
  count,
  href,
  icon,
  empty,
  children,
}: {
  title: string;
  count: number;
  href: string;
  icon: React.ReactNode;
  empty: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[var(--radius-card)] border border-white/60 bg-white/55 p-4 shadow-[var(--shadow-soft)] sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            {icon}
          </span>
          <h3 className="font-display text-lg text-[var(--ink)]">{title}</h3>
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold text-[var(--ink-soft)]">
            {count}
          </span>
        </div>
        <Link
          href={href}
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          View all
        </Link>
      </div>
      {count === 0 ? (
        <p className="px-1 py-6 text-sm text-[var(--ink-muted)]">{empty}</p>
      ) : (
        <div className="divide-y divide-[var(--border-strong)]/40">{children}</div>
      )}
    </section>
  );
}
