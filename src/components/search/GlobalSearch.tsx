"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  CalendarDays,
  CheckSquare,
  NotebookPen,
  Search,
} from "lucide-react";
import { useStore } from "@/lib/store";
import type { EntityType } from "@/lib/types";
import { cn } from "@/lib/utils";

const icons: Record<EntityType, typeof Search> = {
  note: NotebookPen,
  event: CalendarDays,
  reminder: Bell,
  task: CheckSquare,
  bookmark: Bookmark,
  list: CheckSquare,
};

export function GlobalSearch() {
  const { searchOpen, setSearchOpen } = useStore();
  if (!searchOpen) return null;
  return <SearchDialog onClose={() => setSearchOpen(false)} />;
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const { search } = useStore();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const results = useMemo(() => search(query), [query, search]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && results[active]) {
        e.preventDefault();
        router.push(results[active].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [results, active, router, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button
        type="button"
        className="absolute inset-0 bg-[rgba(20,70,65,0.32)] backdrop-blur-[3px] animate-fade-in"
        aria-label="Close search"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Search"
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-[28px] border border-white/80 bg-white/95 shadow-[var(--shadow)] backdrop-blur-xl animate-rise-in"
      >
        <label className="flex items-center gap-3 border-b border-[var(--border-strong)]/50 px-5 py-1">
          <Search
            className="h-[18px] w-[18px] shrink-0 text-[var(--ink-muted)]"
            strokeWidth={1.8}
            aria-hidden
          />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="Search notes, tasks, events…"
            className="h-14 w-full border-0 bg-transparent text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none focus:ring-0"
            aria-label="Search query"
          />
        </label>

        <div className="max-h-[50vh] min-h-[120px] overflow-y-auto p-2">
          {!query.trim() ? (
            <p className="px-3 py-10 text-center text-sm text-[var(--ink-muted)]">
              Type to search across your workspace.
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-[var(--ink-muted)]">
              No matches for “{query}”.
            </p>
          ) : (
            <ul role="listbox" aria-label="Search results">
              {results.map((result, index) => {
                const Icon = icons[result.type];
                return (
                  <li key={`${result.type}-${result.id}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === active}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                        index === active
                          ? "bg-[var(--accent-soft)]"
                          : "hover:bg-[var(--surface-muted)]"
                      )}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => {
                        router.push(result.href);
                        onClose();
                      }}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[var(--ink)]">
                          {result.title}
                        </span>
                        <span className="block truncate text-xs text-[var(--ink-muted)]">
                          {result.subtitle}
                        </span>
                      </span>
                      <span className="text-xs capitalize text-[var(--ink-faint)]">
                        {result.type}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
