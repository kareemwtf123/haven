"use client";

import { useMemo, useState } from "react";
import { CheckSquare, Plus, Trash2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { useMobileMenu } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { PriorityBadge, TagBadge } from "@/components/ui/Badge";
import { TagInput } from "@/components/ui/TagInput";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/lib/store";
import {
  formatShortDate,
  fromLocalDateAndTime,
  toLocalInputDate,
  toLocalInputTime,
} from "@/lib/dates";
import type { Priority, Task } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TasksView() {
  const {
    data,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    createList,
  } = useStore();
  const openMenu = useMobileMenu();
  const [listId, setListId] = useState<string>("all");
  const [showCompleted, setShowCompleted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [listModal, setListModal] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("17:00");
  const [priority, setPriority] = useState<Priority>("medium");
  const [tags, setTags] = useState<string[]>([]);
  const [taskListId, setTaskListId] = useState(data.lists[0]?.id ?? "");

  const tasks = useMemo(() => {
    return data.tasks
      .filter((t) => (listId === "all" ? true : t.listId === listId))
      .filter((t) => (showCompleted ? true : !t.completed))
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const order = { high: 0, medium: 1, low: 2 };
        return order[a.priority] - order[b.priority];
      });
  }, [data.tasks, listId, showCompleted]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setNotes("");
    setDueDate("");
    setDueTime("17:00");
    setPriority("medium");
    setTags([]);
    setTaskListId(
      listId !== "all" ? listId : data.lists[0]?.id ?? ""
    );
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setTitle(task.title);
    setNotes(task.notes);
    setDueDate(task.dueDate ? toLocalInputDate(task.dueDate) : "");
    setDueTime(task.dueDate ? toLocalInputTime(task.dueDate) : "17:00");
    setPriority(task.priority);
    setTags([...task.tags]);
    setTaskListId(task.listId);
    setModalOpen(true);
  };

  const save = () => {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      notes,
      dueDate: dueDate ? fromLocalDateAndTime(dueDate, dueTime) : null,
      priority,
      tags,
      listId: taskListId || data.lists[0]?.id,
    };
    if (editing) {
      updateTask(editing.id, payload);
    } else {
      createTask(payload);
    }
    setModalOpen(false);
  };

  const listName = (id: string) =>
    data.lists.find((l) => l.id === id)?.name ?? "Inbox";

  return (
    <>
      <Header
        title="Tasks"
        subtitle={`${tasks.filter((t) => !t.completed).length} active • ${data.tasks.filter((t) => t.completed).length} completed`}
        onMenuClick={openMenu}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setListModal(true)}>
              New list
            </Button>
          </>
        }
      />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="border-b border-white/50 p-4 lg:w-56 lg:border-b-0 lg:border-r lg:border-white/50 lg:p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            Lists
          </p>
          <div className="flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible">
            <button
              type="button"
              onClick={() => setListId("all")}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-2 text-left text-sm font-medium transition-colors",
                listId === "all"
                  ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                  : "text-[var(--ink-soft)] hover:bg-white/55"
              )}
            >
              All tasks
            </button>
            {data.lists.map((list) => (
              <button
                key={list.id}
                type="button"
                onClick={() => setListId(list.id)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-2 text-left text-sm font-medium transition-colors",
                  listId === list.id
                    ? "bg-[var(--accent)] text-white shadow-[0_6px_16px_var(--accent-glow)]"
                    : "text-[var(--ink-soft)] hover:bg-white/55"
                )}
              >
                {list.name}
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-1.5">
            <button
              type="button"
              onClick={() => setShowCompleted(false)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                !showCompleted
                  ? "bg-white text-[var(--ink)] shadow-[var(--shadow-soft)]"
                  : "bg-white/35 text-[var(--ink-soft)]"
              )}
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => setShowCompleted(true)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                showCompleted
                  ? "bg-white text-[var(--ink)] shadow-[var(--shadow-soft)]"
                  : "bg-white/35 text-[var(--ink-soft)]"
              )}
            >
              All
            </button>
          </div>
        </aside>

        <div className="flex-1 px-4 py-5 sm:px-6">
          <div className="mb-3 hidden grid-cols-[1fr_110px_120px_40px] gap-3 px-4 text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)] md:grid">
            <span>Task name</span>
            <span>Status</span>
            <span>List</span>
            <span />
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="mb-3 flex w-full items-center gap-2 rounded-full bg-[var(--mint-soft)] px-4 py-3 text-sm font-medium text-[#1f6f64] transition-colors hover:bg-[var(--mint)]/45"
          >
            <Plus className="h-4 w-4" />
            Add task
          </button>

          {tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" />}
              title="No tasks here"
              description="Create a task with a due date, priority, and tags."
              actionLabel="Add task"
              onAction={openCreate}
            />
          ) : (
            <ul className="space-y-2">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="grid items-center gap-3 rounded-[18px] border border-white/70 bg-white/70 px-4 py-3.5 shadow-[var(--shadow-soft)] transition-colors hover:bg-white/90 md:grid-cols-[1fr_110px_120px_40px]"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <Checkbox
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      label={`Complete ${task.title}`}
                      className="mt-0.5"
                    />
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      onClick={() => openEdit(task)}
                    >
                      <p
                        className={cn(
                          "font-semibold text-[var(--ink)]",
                          task.completed &&
                            "text-[var(--ink-muted)] line-through"
                        )}
                      >
                        {task.title}
                      </p>
                      {task.notes ? (
                        <p className="mt-0.5 line-clamp-1 text-sm text-[var(--ink-muted)]">
                          {task.notes}
                        </p>
                      ) : null}
                      <div className="mt-2 flex flex-wrap gap-1.5 md:hidden">
                        <PriorityBadge priority={task.priority} />
                        <TagBadge>{listName(task.listId)}</TagBadge>
                        {task.dueDate ? (
                          <TagBadge>
                            Due {formatShortDate(task.dueDate)}
                          </TagBadge>
                        ) : null}
                      </div>
                    </button>
                  </div>
                  <div className="hidden md:block">
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div className="hidden md:block">
                    <TagBadge>{listName(task.listId)}</TagBadge>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="ml-auto h-9 w-9"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit task" : "New task"}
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
          <Field label="Title" htmlFor="task-title">
            <Input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Due date" htmlFor="task-due">
              <Input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </Field>
            <Field label="Time" htmlFor="task-time">
              <Input
                id="task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </Field>
            <Field label="Priority" htmlFor="task-priority">
              <Select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </Field>
            <Field label="List" htmlFor="task-list">
              <Select
                id="task-list"
                value={taskListId}
                onChange={(e) => setTaskListId(e.target.value)}
              >
                {data.lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Tags" htmlFor="task-tags">
            <TagInput id="task-tags" value={tags} onChange={setTags} />
          </Field>
          <Field label="Notes" htmlFor="task-notes">
            <Textarea
              id="task-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={listModal}
        onClose={() => setListModal(false)}
        title="New list"
        footer={
          <>
            <Button variant="secondary" onClick={() => setListModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!newListName.trim()) return;
                const list = createList(newListName.trim());
                setListId(list.id);
                setNewListName("");
                setListModal(false);
              }}
              disabled={!newListName.trim()}
            >
              Create list
            </Button>
          </>
        }
      >
        <Field label="List name" htmlFor="list-name">
          <Input
            id="list-name"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="e.g. Home projects"
            autoFocus
          />
        </Field>
      </Modal>
    </>
  );
}
