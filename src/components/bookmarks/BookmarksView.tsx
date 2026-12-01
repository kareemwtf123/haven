"use client";

import { useMemo, useState } from "react";
import { Bookmark, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useMobileMenu } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { TagBadge } from "@/components/ui/Badge";
import { TagInput } from "@/components/ui/TagInput";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/lib/store";
import { hostnameFromUrl, matchesQuery } from "@/lib/utils";
import type { Bookmark as BookmarkType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookmarksView() {
  const { data, createBookmark, updateBookmark, deleteBookmark } = useStore();
  const openMenu = useMobileMenu();
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BookmarkType | null>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    data.bookmarks.forEach((b) => b.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [data.bookmarks]);

  const bookmarks = useMemo(() => {
    return data.bookmarks
      .filter((b) => (activeTag ? b.tags.includes(activeTag) : true))
      .filter((b) =>
        matchesQuery(query, b.title, b.url, b.description, b.tags)
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  }, [data.bookmarks, query, activeTag]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setUrl("");
    setDescription("");
    setTags([]);
    setModalOpen(true);
  };

  const openEdit = (bookmark: BookmarkType) => {
    setEditing(bookmark);
    setTitle(bookmark.title);
    setUrl(bookmark.url);
    setDescription(bookmark.description);
    setTags([...bookmark.tags]);
    setModalOpen(true);
  };

  const save = () => {
    if (!title.trim() || !url.trim()) return;
    if (editing) {
      updateBookmark(editing.id, {
        title: title.trim(),
        url,
        description,
        tags,
      });
    } else {
      createBookmark({
        title: title.trim(),
        url,
        description,
        tags,
      });
    }
    setModalOpen(false);
  };

  return (
    <>
      <Header
        title="Bookmarks"
        subtitle={`${data.bookmarks.length} saved link${data.bookmarks.length === 1 ? "" : "s"}`}
        onMenuClick={openMenu}
        actions={
          <Button variant="secondary" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add bookmark</span>
          </Button>
        }
      />

      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-faint)]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bookmarks"
                className="pl-9"
                aria-label="Search bookmarks"
              />
            </div>
          </div>

          {allTags.length > 0 ? (
            <div className="mb-5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTag(null)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium",
                  !activeTag
                    ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                    : "bg-white/45 text-[var(--ink-soft)]"
                )}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setActiveTag((current) => (current === tag ? null : tag))
                  }
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-sm font-medium",
                    activeTag === tag
                      ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                      : "bg-white/45 text-[var(--ink-soft)]"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          ) : null}

          {bookmarks.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-5 w-5" />}
              title={query || activeTag ? "No matches" : "No bookmarks yet"}
              description="Save links with titles, descriptions, and tags for later."
              actionLabel="Add bookmark"
              onAction={openCreate}
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {bookmarks.map((bookmark) => (
                <li
                  key={bookmark.id}
                  className="group flex flex-col rounded-[22px] border border-white/70 bg-white/70 p-4 shadow-[var(--shadow-soft)] transition-colors hover:bg-white/90"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      onClick={() => openEdit(bookmark)}
                    >
                      <p className="font-medium text-[var(--ink)]">
                        {bookmark.title}
                      </p>
                      <p className="mt-1 text-sm text-[var(--accent)]">
                        {hostnameFromUrl(bookmark.url)}
                      </p>
                    </button>
                    <div className="flex shrink-0 gap-1">
                      <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[var(--ink-soft)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                        aria-label={`Open ${bookmark.title}`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${bookmark.title}`}
                        onClick={() => deleteBookmark(bookmark.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {bookmark.description ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--ink-soft)]">
                      {bookmark.description}
                    </p>
                  ) : null}
                  {bookmark.tags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {bookmark.tags.map((tag) => (
                        <TagBadge key={tag}>{tag}</TagBadge>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit bookmark" : "New bookmark"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={!title.trim() || !url.trim()}
            >
              {editing ? "Save" : "Create"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title" htmlFor="bm-title">
            <Input
              id="bm-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </Field>
          <Field label="URL" htmlFor="bm-url">
            <Input
              id="bm-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
            />
          </Field>
          <Field label="Description" htmlFor="bm-desc">
            <Textarea
              id="bm-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field label="Tags" htmlFor="bm-tags">
            <TagInput id="bm-tags" value={tags} onChange={setTags} />
          </Field>
        </div>
      </Modal>
    </>
  );
}
