"use client";

import { useState } from "react";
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
  FilmingTask,
  FilmingPriority,
  SimpleStatus,
  ID,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "Talking-head intro",
  "Talking-head conclusion",
  "Collection detail shots",
  "Tags and labels",
  "Fabric close-ups",
  "Jewelry clasps",
  "Broken/damaged pieces",
  "Try-on full-body shots",
  "Mirror shots",
  "Styling variations",
  "Voiceover recording",
  "Extra talking while trying on",
  "Thumbnail photos",
  "Short-form clips for TikTok/Reels",
];

const PRIORITIES: FilmingPriority[] = ["low", "medium", "high"];
const STATUSES: SimpleStatus[] = ["todo", "in progress", "done"];

const empty: Omit<FilmingTask, "id"> = {
  name: "",
  category: CATEGORIES[0],
  relatedPieceId: null,
  relatedChapterId: null,
  priority: "medium",
  estimatedMinutes: 30,
  location: "",
  status: "todo",
  notes: "",
};

export default function FilmingPage() {
  return (
    <Hydrated>
      <Filming />
    </Hydrated>
  );
}

function Filming() {
  const tasks = useStore((s) => s.filmingTasks);
  const pieces = useStore((s) => s.pieces);
  const chapters = useStore((s) => s.chapters);
  const addFilmingTask = useStore((s) => s.addFilmingTask);
  const updateFilmingTask = useStore((s) => s.updateFilmingTask);
  const deleteFilmingTask = useStore((s) => s.deleteFilmingTask);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const editing = tasks.find((t) => t.id === editingId);

  const grouped = new Map<string, FilmingTask[]>();
  CATEGORIES.forEach((c) => grouped.set(c, []));
  tasks.forEach((t) => {
    if (!grouped.has(t.category)) grouped.set(t.category, []);
    grouped.get(t.category)!.push(t);
  });

  const totalMinutes = tasks
    .filter((t) => t.status !== "done")
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);

  return (
    <>
      <PageHeader
        eyebrow="VII — Filming & B-roll checklist"
        title="The shot list"
        description="Every shot, every clip, every voiceover. Group by category, mark priority, and walk into the room knowing what to capture."
        actions={
          <>
            <span className="text-xs text-ash self-center font-serif italic">
              ~{Math.round(totalMinutes / 60)}h of work remaining
            </span>
            <button className="btn btn-primary" onClick={() => setCreating(true)}>
              + New shot
            </button>
          </>
        }
      />

      <div className="space-y-6">
        {Array.from(grouped.entries()).map(([cat, items]) => (
          <section key={cat} className="panel">
            <header className="px-5 py-4 border-b border-graphite/60 flex items-center justify-between">
              <p className="editorial-heading">{cat}</p>
              <span className="text-xs text-ash">
                {items.filter((i) => i.status === "done").length}/{items.length}
              </span>
            </header>
            {items.length === 0 ? (
              <p className="px-5 py-4 text-ash text-sm font-serif italic">
                No shots in this category yet.
              </p>
            ) : (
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
                        onChange={(e) => {
                          e.stopPropagation();
                          updateFilmingTask(t.id, {
                            status: e.target.checked ? "done" : "todo",
                          });
                        }}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div className="flex-1">
                        <p
                          className={cn(
                            "text-pearl",
                            t.status === "done" &&
                              "line-through text-ash"
                          )}
                        >
                          {t.name}
                        </p>
                        <p className="text-[11px] text-ash mt-1">
                          {t.location || "—"} · {t.estimatedMinutes}m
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
            )}
          </section>
        ))}
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="New shot"
        title="Add to the shot list"
      >
        <FilmingForm
          pieces={pieces}
          chapters={chapters}
          initial={empty}
          onSubmit={(data) => {
            addFilmingTask(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditingId(null)}
        eyebrow="Shot"
        title={editing?.name || ""}
      >
        {editing && (
          <FilmingForm
            pieces={pieces}
            chapters={chapters}
            initial={editing}
            onSubmit={(data) => {
              updateFilmingTask(editing.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deleteFilmingTask(editing.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function FilmingForm({
  initial,
  pieces,
  chapters,
  onSubmit,
  onDelete,
}: {
  initial: Omit<FilmingTask, "id"> & { id?: string };
  pieces: { id: ID; name: string }[];
  chapters: { id: ID; title: string; order: number }[];
  onSubmit: (data: Omit<FilmingTask, "id">) => void;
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
      <Field label="Name">
        <TextInput value={d.name} onChange={(v) => update("name", v)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Category">
          <select
            className="select"
            value={d.category}
            onChange={(e) => update("category", e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Location / setup">
          <TextInput
            value={d.location}
            onChange={(v) => update("location", v)}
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
        <Field label="Related chapter" className="md:col-span-2">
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
            onClick={() => confirm("Delete shot?") && onDelete()}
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
