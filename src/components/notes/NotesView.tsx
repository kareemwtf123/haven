"use client";

import { useMemo, useState } from "react";
import { NotebookPen, Plus, Search, Star, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useMobileMenu } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { TagBadge } from "@/components/ui/Badge";
import { TagInput } from "@/components/ui/TagInput";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/lib/store";
import { formatDateTime } from "@/lib/dates";
import { cn, matchesQuery } from "@/lib/utils";
import type { Note } from "@/lib/types";

export function NotesView() {
  const { data, createNote, updateNote, deleteNote } = useStore();
  const openMenu = useMobileMenu();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "favorites">("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    data.notes[0]?.id ?? null
  );
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<Note>>({});

  const notes = useMemo(() => {
    return data.notes
      .filter((n) => (filter === "favorites" ? n.favorite : true))
      .filter((n) => matchesQuery(query, n.title, n.content, n.tags))
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  }, [data.notes, filter, query]);

  const selected = notes.find((n) => n.id === selectedId) ?? notes[0] ?? null;

  const startEdit = (note: Note) => {
    setDraft({
      title: note.title,
      content: note.content,
      tags: [...note.tags],
      favorite: note.favorite,
    });
    setEditing(true);
  };

  const saveEdit = () => {
    if (!selected) return;
    updateNote(selected.id, {
      title: draft.title?.trim() || "Untitled note",
      content: draft.content ?? "",
      tags: draft.tags ?? [],
      favorite: draft.favorite ?? false,
    });
    setEditing(false);
  };

  const handleCreate = () => {
    const note = createNote({
      title: "Untitled note",
      content: "",
      tags: [],
    });
    setSelectedId(note.id);
    setDraft({
      title: note.title,
      content: note.content,
      tags: [],
      favorite: false,
    });
    setEditing(true);
  };

  return (
    <>
      <Header
        title="Notes"
        subtitle={`${data.notes.length} note${data.notes.length === 1 ? "" : "s"}`}
        onMenuClick={openMenu}
        actions={
          <Button variant="secondary" onClick={handleCreate}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New note</span>
          </Button>
        }
      />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex w-full flex-col border-b border-white/50 lg:w-[340px] lg:border-b-0 lg:border-r lg:border-white/50">
          <div className="space-y-3 p-4 sm:px-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-faint)]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes"
                className="pl-9"
                aria-label="Search notes"
              />
            </div>
            <div className="flex gap-1.5">
              {(["all", "favorites"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition-colors",
                    filter === f
                      ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                      : "bg-white/45 text-[var(--ink-soft)]"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4">
            {notes.length === 0 ? (
              <div className="px-3 py-8">
                <EmptyState
                  icon={<NotebookPen className="h-5 w-5" />}
                  title={query ? "No matching notes" : "No notes yet"}
                  description={
                    query
                      ? "Try a different search or clear filters."
                      : "Capture thoughts, lists, and ideas — Markdown welcome."
                  }
                  actionLabel="Create note"
                  onAction={handleCreate}
                />
              </div>
            ) : (
              <ul className="space-y-1">
                {notes.map((note) => (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(note.id);
                        setEditing(false);
                      }}
                      className={cn(
                        "w-full rounded-2xl px-3 py-3 text-left transition-colors",
                        selected?.id === note.id
                          ? "bg-[var(--accent-soft)]"
                          : "hover:bg-white/55"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-medium text-[var(--ink)]">
                          {note.title}
                        </p>
                        {note.favorite ? (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-[var(--warn)] text-[var(--warn)]" />
                        ) : null}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-muted)]">
                        {note.content || "Empty note"}
                      </p>
                      {note.tags.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {note.tags.slice(0, 3).map((tag) => (
                            <TagBadge key={tag}>{tag}</TagBadge>
                          ))}
                        </div>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

          <div className="flex min-w-0 flex-1 flex-col bg-white/25">
          {!selected ? (
            <div className="flex flex-1 items-center justify-center p-8">
              <EmptyState
                icon={<NotebookPen className="h-5 w-5" />}
                title="Select a note"
                description="Or create a new one to start writing."
                actionLabel="New note"
                onAction={handleCreate}
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/50 px-5 py-4">
                <div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Updated {formatDateTime(selected.updatedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      updateNote(selected.id, { favorite: !selected.favorite })
                    }
                    aria-label={
                      selected.favorite ? "Remove favorite" : "Add favorite"
                    }
                  >
                    <Star
                      className={cn(
                        "h-4 w-4",
                        selected.favorite &&
                          "fill-[var(--warn)] text-[var(--warn)]"
                      )}
                    />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => startEdit(selected)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      deleteNote(selected.id);
                      setSelectedId(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>

              <article className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
                <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">
                  {selected.title}
                </h2>
                {selected.tags.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {selected.tags.map((tag) => (
                      <TagBadge key={tag}>{tag}</TagBadge>
                    ))}
                  </div>
                ) : null}
                <div className="prose-note mt-6 whitespace-pre-wrap text-[15px] leading-7 text-[var(--ink-soft)]">
                  {selected.content || (
                    <span className="text-[var(--ink-faint)]">
                      This note is empty. Click Edit to add Markdown content.
                    </span>
                  )}
                </div>
              </article>
            </div>
          )}
        </div>
      </main>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit note"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button onClick={saveEdit}>Save note</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title" htmlFor="note-title">
            <Input
              id="note-title"
              value={draft.title ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            />
          </Field>
          <Field label="Content (Markdown)" htmlFor="note-content">
            <Textarea
              id="note-content"
              className="min-h-[220px] font-mono text-[13px]"
              value={draft.content ?? ""}
              onChange={(e) =>
                setDraft((d) => ({ ...d, content: e.target.value }))
              }
            />
          </Field>
          <Field label="Tags" htmlFor="note-tags">
            <TagInput
              id="note-tags"
              value={draft.tags ?? []}
              onChange={(tags) => setDraft((d) => ({ ...d, tags }))}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
            <input
              type="checkbox"
              checked={draft.favorite ?? false}
              onChange={(e) =>
                setDraft((d) => ({ ...d, favorite: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[var(--border)]"
            />
            Favorite this note
          </label>
        </div>
      </Modal>
    </>
  );
}
