"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Hydrated } from "@/components/Hydrated";
import { Modal } from "@/components/Modal";
import {
  Field,
  TextInput,
  Select,
  Textarea,
  NumberInput,
} from "@/components/Field";
import type {
  ProjectTask,
  TaskCategory,
  FilmingPriority,
  SimpleStatus,
  ID,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const CATS: TaskCategory[] = [
  "script",
  "research",
  "filming",
  "voiceover",
  "editing",
  "thumbnail",
  "upload",
  "social promo",
];
const PRIORITIES: FilmingPriority[] = ["low", "medium", "high"];
const STATUSES: SimpleStatus[] = ["todo", "in progress", "done"];

const empty: Omit<ProjectTask, "id"> = {
  title: "",
  category: "script",
  priority: "medium",
  dueDate: "",
  estimatedMinutes: 60,
  status: "todo",
  relatedPieceId: null,
  relatedChapterId: null,
  notes: "",
};

type View =
  | "all"
  | "today"
  | "this week"
  | "overdue"
  | "high priority"
  | "needs recording"
  | "needs editing";

export default function TasksPage() {
  return (
    <Hydrated>
      <Tasks />
    </Hydrated>
  );
}

function Tasks() {
  const tasks = useStore((s) => s.tasks);
  const pieces = useStore((s) => s.pieces);
  const chapters = useStore((s) => s.chapters);
  const addTask = useStore((s) => s.addTask);
  const updateTask = useStore((s) => s.updateTask);
  const deleteTask = useStore((s) => s.deleteTask);

  const [view, setView] = useState<View>("all");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = tasks.find((t) => t.id === editingId);

  const filtered = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return tasks.filter((t) => {
      if (view === "all") return true;
      if (view === "today") return t.dueDate === today && t.status !== "done";
      if (view === "this week")
        return t.dueDate && t.dueDate <= weekFromNow && t.status !== "done";
      if (view === "overdue")
        return t.dueDate && t.dueDate < today && t.status !== "done";
      if (view === "high priority")
        return t.priority === "high" && t.status !== "done";
      if (view === "needs recording")
        return ["filming", "voiceover"].includes(t.category) && t.status !== "done";
      if (view === "needs editing")
        return t.category === "editing" && t.status !== "done";
      return true;
    });
  }, [tasks, view]);

  const grouped = new Map<TaskCategory, ProjectTask[]>();
  CATS.forEach((c) => grouped.set(c, []));
  filtered.forEach((t) => {
    if (!grouped.has(t.category)) grouped.set(t.category, []);
    grouped.get(t.category)!.push(t);
  });

  return (
    <>
      <PageHeader
        eyebrow="XI — Task manager"
        title="What's next"
        description="A specific list for this video. Categorized, dated, prioritized — no all-purpose chaos."
        actions={
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            + New task
          </button>
        }
      />

      <div className="panel panel-pad mb-6 flex flex-wrap gap-2">
        {(
          [
            "all",
            "today",
            "this week",
            "overdue",
            "high priority",
            "needs recording",
            "needs editing",
          ] as View[]
        ).map((v) => (
          <button
            key={v}
            className={cn(
              "btn",
              view === v ? "btn-primary" : ""
            )}
            onClick={() => setView(v)}
          >
            {v}
          </button>
        ))}
      </div>

      <p className="editorial-heading mb-4">{filtered.length} tasks shown</p>

      <div className="space-y-6">
        {Array.from(grouped.entries())
          .filter(([, items]) => items.length > 0)
          .map(([cat, items]) => (
            <section key={cat} className="panel">
              <header className="px-5 py-4 border-b border-graphite/60 flex items-center justify-between">
                <p className="editorial-heading">{cat}</p>
                <span className="text-xs text-ash">{items.length}</span>
              </header>
              <ul>
                {items.map((t) => (
                  <li
                    key={t.id}
                    className="border-b border-graphite/40 last:border-0 px-5 py-4 hover:bg-smoke/40 cursor-pointer"
                    onClick={() => setEditingId(t.id)}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        className="accent-gilt h-4 w-4 mt-1"
                        checked={t.status === "done"}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          updateTask(t.id, {
                            status: e.target.checked ? "done" : "todo",
                          })
                        }
                      />
                      <div className="flex-1">
                        <p
                          className={cn(
                            "text-pearl",
                            t.status === "done" && "line-through text-ash"
                          )}
                        >
                          {t.title}
                        </p>
                        <p className="text-[11px] text-ash mt-0.5">
                          due {t.dueDate || "—"} · {t.estimatedMinutes}m
                        </p>
                      </div>
                      <span
                        className={cn(
                          "tag",
                          t.priority === "high" && "tag-burgundy",
                          t.priority === "medium" && "tag-gilt"
                        )}
                      >
                        {t.priority}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="New task"
        title="Add a task"
      >
        <TaskForm
          initial={empty}
          pieces={pieces}
          chapters={chapters}
          onSubmit={(data) => {
            addTask(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditingId(null)}
        eyebrow="Task"
        title={editing?.title || ""}
      >
        {editing && (
          <TaskForm
            initial={editing}
            pieces={pieces}
            chapters={chapters}
            onSubmit={(data) => {
              updateTask(editing.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deleteTask(editing.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function TaskForm({
  initial,
  pieces,
  chapters,
  onSubmit,
  onDelete,
}: {
  initial: Omit<ProjectTask, "id"> & { id?: string };
  pieces: { id: ID; name: string }[];
  chapters: { id: ID; title: string; order: number }[];
  onSubmit: (data: Omit<ProjectTask, "id">) => void;
  onDelete?: () => void;
}) {
  const [d, setD] = useState(initial);
  const update = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) =>
    setD((p) => ({ ...p, [k]: v }));
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const { id: _id, ...rest } = d as typeof d & { id?: string };
        onSubmit(rest);
      }}
    >
      <Field label="Title">
        <TextInput value={d.title} onChange={(v) => update("title", v)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Category">
          <Select
            value={d.category}
            onChange={(v) => update("category", v)}
            options={CATS}
          />
        </Field>
        <Field label="Priority">
          <Select
            value={d.priority}
            onChange={(v) => update("priority", v)}
            options={PRIORITIES}
          />
        </Field>
        <Field label="Status">
          <Select
            value={d.status}
            onChange={(v) => update("status", v)}
            options={STATUSES}
          />
        </Field>
        <Field label="Due date">
          <input
            type="date"
            className="input"
            value={d.dueDate}
            onChange={(e) => update("dueDate", e.target.value)}
          />
        </Field>
        <Field label="Estimated minutes">
          <NumberInput
            value={d.estimatedMinutes}
            onChange={(v) => update("estimatedMinutes", v ?? 0)}
            min={0}
          />
        </Field>
        <Field label="Related piece">
          <select
            className="select"
            value={d.relatedPieceId ?? ""}
            onChange={(e) => update("relatedPieceId", e.target.value || null)}
          >
            <option value="">— none —</option>
            {pieces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Related chapter" className="md:col-span-3">
          <select
            className="select"
            value={d.relatedChapterId ?? ""}
            onChange={(e) =>
              update("relatedChapterId", e.target.value || null)
            }
          >
            <option value="">— none —</option>
            {chapters
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.order}. {c.title}
                </option>
              ))}
          </select>
        </Field>
      </div>
      <Field label="Notes">
        <Textarea value={d.notes} onChange={(v) => update("notes", v)} />
      </Field>
      <div className="flex items-center justify-between pt-4 border-t border-graphite/60">
        {onDelete ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => confirm("Delete task?") && onDelete()}
          >
            Delete
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn btn-primary">
          Save
        </button>
      </div>
    </form>
  );
}
