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
import type { TimelineSegment, EditingStatus } from "@/lib/types";
import { formatRuntime, statusToPercent, cn } from "@/lib/utils";
import { ProgressBar } from "@/components/ProgressBar";

const STATUSES: EditingStatus[] = [
  "not started",
  "rough cut",
  "fine cut",
  "polish",
  "done",
];

const empty: Omit<TimelineSegment, "id"> = {
  order: 1,
  segmentName: "",
  estimatedStart: 0,
  estimatedEnd: 0,
  footageNeeded: "",
  voiceoverNeeded: "",
  referenceClipsNeeded: "",
  textOverlays: "",
  musicMood: "",
  editingStatus: "not started",
  notes: "",
};

export default function EditingPage() {
  return (
    <Hydrated>
      <Editing />
    </Hydrated>
  );
}

function Editing() {
  const segments = useStore((s) => s.timeline);
  const addTimelineSegment = useStore((s) => s.addTimelineSegment);
  const updateTimelineSegment = useStore((s) => s.updateTimelineSegment);
  const deleteTimelineSegment = useStore((s) => s.deleteTimelineSegment);
  const reorderTimeline = useStore((s) => s.reorderTimeline);

  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = segments.find((s) => s.id === editingId);

  const ordered = [...segments].sort((a, b) => a.order - b.order);
  const totalSeconds = ordered.length
    ? Math.max(...ordered.map((s) => s.estimatedEnd))
    : 0;

  const move = (id: string, dir: -1 | 1) => {
    const ids = ordered.map((s) => s.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderTimeline(ids);
  };

  return (
    <>
      <PageHeader
        eyebrow="VIII — Editing timeline"
        title="The cut, on paper"
        description="Plan the sequence before you open the editor. Each segment links to footage, voiceover, references, and music mood."
        actions={
          <>
            <span className="text-xs text-ash self-center font-serif italic">
              est. final length: {formatRuntime(totalSeconds)}
            </span>
            <button className="btn btn-primary" onClick={() => setCreating(true)}>
              + Add segment
            </button>
          </>
        }
      />

      {/* Visual sequence board */}
      <div className="panel panel-pad mb-8 overflow-x-auto">
        <p className="editorial-heading mb-4">Sequence board</p>
        <div className="flex gap-2 min-w-min">
          {ordered.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setEditingId(s.id)}
              className={cn(
                "min-w-[180px] max-w-[220px] panel panel-pad text-left flex flex-col flex-shrink-0",
                "hover:border-gilt/60 transition-colors"
              )}
              style={{
                width: `${Math.max(
                  180,
                  Math.min(
                    340,
                    (s.estimatedEnd - s.estimatedStart) * 1.2 + 180
                  )
                )}px`,
              }}
            >
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-serif italic text-gilt text-xs">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[10px] text-ash">
                  {formatRuntime(s.estimatedStart)} –{" "}
                  {formatRuntime(s.estimatedEnd)}
                </span>
              </div>
              <p className="display-serif text-pearl text-lg leading-tight">
                {s.segmentName}
              </p>
              <p className="text-[10px] text-ash mt-2 capitalize">
                {s.editingStatus}
              </p>
              <div className="mt-2">
                <ProgressBar
                  value={statusToPercent(s.editingStatus)}
                  size="sm"
                  tone="gilt"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {ordered.map((s) => (
          <div
            key={s.id}
            className="panel p-5 flex items-start gap-5"
          >
            <div className="flex flex-col items-center gap-1 mt-1 flex-shrink-0">
              <button
                className="text-xs text-ash hover:text-gilt"
                onClick={() => move(s.id, -1)}
              >
                ↑
              </button>
              <span className="font-serif italic text-gilt text-xs">
                {s.order}
              </span>
              <button
                className="text-xs text-ash hover:text-gilt"
                onClick={() => move(s.id, 1)}
              >
                ↓
              </button>
            </div>
            <button
              className="flex-1 text-left"
              onClick={() => setEditingId(s.id)}
            >
              <div className="flex items-baseline justify-between mb-1">
                <p className="display-serif text-xl text-pearl">
                  {s.segmentName}
                </p>
                <span className="text-xs font-serif italic text-ash">
                  {formatRuntime(s.estimatedStart)} –{" "}
                  {formatRuntime(s.estimatedEnd)}
                </span>
              </div>
              <p className="text-xs text-ash">
                {s.musicMood && <>♪ {s.musicMood} · </>}
                <span className="capitalize">{s.editingStatus}</span>
              </p>
              {s.notes && (
                <p className="text-sm text-pearl/80 mt-2 font-serif">
                  {s.notes}
                </p>
              )}
            </button>
          </div>
        ))}
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="New segment"
        title="Add timeline segment"
      >
        <SegmentForm
          initial={{ ...empty, order: ordered.length + 1 }}
          onSubmit={(data) => {
            addTimelineSegment(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditingId(null)}
        eyebrow="Edit segment"
        title={editing?.segmentName || ""}
      >
        {editing && (
          <SegmentForm
            initial={editing}
            onSubmit={(data) => {
              updateTimelineSegment(editing.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deleteTimelineSegment(editing.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function SegmentForm({
  initial,
  onSubmit,
  onDelete,
}: {
  initial: Omit<TimelineSegment, "id"> & { id?: string };
  onSubmit: (data: Omit<TimelineSegment, "id">) => void;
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
      <Field label="Segment name">
        <TextInput
          value={d.segmentName}
          onChange={(v) => update("segmentName", v)}
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Start (seconds)">
          <NumberInput
            value={d.estimatedStart}
            onChange={(v) => update("estimatedStart", v ?? 0)}
            min={0}
          />
        </Field>
        <Field label="End (seconds)">
          <NumberInput
            value={d.estimatedEnd}
            onChange={(v) => update("estimatedEnd", v ?? 0)}
            min={0}
          />
        </Field>
        <Field label="Editing status">
          <Select
            value={d.editingStatus}
            onChange={(v) => update("editingStatus", v)}
            options={STATUSES}
          />
        </Field>
      </div>
      <Field label="Footage needed">
        <Textarea
          value={d.footageNeeded}
          onChange={(v) => update("footageNeeded", v)}
          rows={2}
        />
      </Field>
      <Field label="Voiceover needed">
        <Textarea
          value={d.voiceoverNeeded}
          onChange={(v) => update("voiceoverNeeded", v)}
          rows={2}
        />
      </Field>
      <Field label="Reference clips needed">
        <Textarea
          value={d.referenceClipsNeeded}
          onChange={(v) => update("referenceClipsNeeded", v)}
          rows={2}
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Text overlays">
          <Textarea
            value={d.textOverlays}
            onChange={(v) => update("textOverlays", v)}
            rows={2}
          />
        </Field>
        <Field label="Music / mood">
          <Textarea
            value={d.musicMood}
            onChange={(v) => update("musicMood", v)}
            rows={2}
          />
        </Field>
      </div>
      <Field label="Notes">
        <Textarea value={d.notes} onChange={(v) => update("notes", v)} rows={2} />
      </Field>
      <div className="flex items-center justify-between pt-4 border-t border-graphite/60">
        {onDelete ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => confirm("Delete segment?") && onDelete()}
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
