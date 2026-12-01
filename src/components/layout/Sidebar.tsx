"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  CalendarDays,
  CheckSquare,
  Home,
  NotebookPen,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewId } from "@/lib/types";
import { useStore } from "@/lib/store";

const navItems: Array<{
  id: ViewId;
  href: string;
  label: string;
  icon: typeof Home;
}> = [
  { id: "today", href: "/", label: "Today", icon: Home },
  { id: "notes", href: "/notes", label: "Notes", icon: NotebookPen },
  { id: "calendar", href: "/calendar", label: "Calendar", icon: CalendarDays },
  { id: "reminders", href: "/reminders", label: "Reminders", icon: Bell },
  { id: "tasks", href: "/tasks", label: "Tasks", icon: CheckSquare },
  { id: "bookmarks", href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { todaySummary } = useStore();
  const dueCount =
    todaySummary.events.length +
    todaySummary.reminders.length +
    todaySummary.tasks.length;

  return (
    <aside className="flex h-full w-full flex-col text-[var(--ink)]">
      <div className="px-5 pb-2 pt-7">
        <Link
          href="/"
          onClick={onNavigate}
          className="group block focus-visible:outline-none"
        >
          <p className="font-display text-[1.7rem] leading-none text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
            Haven
          </p>
          <p className="mt-2 text-[13px] text-[var(--ink-muted)]">
            Your calm workspace
          </p>
        </Link>
      </div>

      <nav className="mt-7 flex-1 space-y-1.5 px-3" aria-label="Primary">
        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-[var(--accent)] text-white shadow-[0_8px_20px_var(--accent-glow)]"
                  : "text-[var(--ink-soft)] hover:bg-white/45 hover:text-[var(--ink)]"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-[18px] w-[18px] opacity-90" strokeWidth={1.8} aria-hidden />
              <span className="flex-1">{item.label}</span>
              {item.id === "today" && dueCount > 0 ? (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                    active
                      ? "bg-white/25 text-white"
                      : "bg-[var(--accent-soft)] text-[var(--accent)]"
                  )}
                >
                  {dueCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-5 py-5">
        <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">
          Press{" "}
          <kbd className="rounded-md bg-white/50 px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-soft)]">
            ⌘K
          </kbd>{" "}
          to search
        </p>
      </div>
    </aside>
  );
}
