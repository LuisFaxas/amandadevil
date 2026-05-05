"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { ScriptChapter, ProductionStatus } from "@/lib/types";
import { PageHeader } from "@/components/PageHeader";
import { Hydrated } from "@/components/Hydrated";
import { Field, NumberInput, Select, Textarea, TextInput } from "@/components/Field";
import { ProgressBar } from "@/components/ProgressBar";
import { formatRuntime, statusToPercent, cn } from "@/lib/utils";

const STATUSES: ProductionStatus[] = [
  "not started",
  "drafting",
  "needs research",
  "ready to record",
  "recorded",
  "edited",
];

export default function ScriptPage() {
  return (
    <Hydrated>
      <ScriptBuilder />
    </Hydrated>
  );
}

function ScriptBuilder() {
  const chapters = useStore((s) => s.chapters);
  const updateChapter = useStore((s) => s.updateChapter);
  const addChapter = useStore((s) => s.addChapter);
  const deleteChapter = useStore((s) => s.deleteChapter);
  const reorderChapters = useStore((s) => s.reorderChapters);

  const ordered = [...chapters].sort((a, b) => a.order - b.order);
  const [activeId, setActiveId] = useState<string | null>(
    ordered[0]?.id ?? null
  );
  const active = chapters.find((c) => c.id === activeId);

  const totalRuntime = chapters.reduce(
    (s, c) => s + c.estimatedRuntimeSeconds,
    0
  );

  const move = (id: string, dir: -1 | 1) => {
    const ids = ordered.map((c) => c.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    reorderChapters(ids);
  };

  return (
    <>
      <PageHeader
        eyebrow="III — Script builder"
        title="The voice of the video"
        description="Eleven chapters. One archive. Write each section, mark its status, and the dashboard updates itself."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => {
              const id = addChapter({
                order: chapters.length + 1,
                title: "New chapter",
                purpose: "",
                scriptDraft: "",
                talkingHeadNotes: "",
                voiceoverNotes: "",
                visualNotes: "",
                bRollNeeded: "",
                referenceClipsNeeded: "",
                estimatedRuntimeSeconds: 0,
                status: "not started",
              });
              setActiveId(id);
            }}
          >
            + New chapter
          </button>
        }
      />

      <HookGenerator />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        {/* Chapter list */}
        <aside className="lg:col-span-4">
          <div className="panel">
            <div className="px-5 py-4 border-b border-graphite/60 flex items-center justify-between">
              <p className="editorial-heading">Chapters</p>
              <span className="text-[11px] font-serif italic text-ash">
                est. {formatRuntime(totalRuntime)}
              </span>
            </div>
            <ol>
              {ordered.map((c) => (
                <li
                  key={c.id}
                  className={cn(
                    "border-b border-graphite/40 last:border-0 cursor-pointer transition-colors",
                    activeId === c.id
                      ? "bg-graphite/40"
                      : "hover:bg-smoke/60"
                  )}
                >
                  <button
                    className="text-left px-5 py-4 w-full"
                    onClick={() => setActiveId(c.id)}
                  >
                    <div className="flex items-baseline justify-between gap-3 mb-1">
                      <span className="font-serif italic text-gilt text-xs">
                        {String(c.order).padStart(2, "0")}.
                      </span>
                      <span
                        className={cn(
                          "tag",
                          c.status === "edited" && "tag-gilt",
                          c.status === "needs research" && "tag-burgundy"
                        )}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="text-sm text-pearl">{c.title}</p>
                    <div className="mt-2">
                      <ProgressBar
                        value={statusToPercent(c.status)}
                        size="sm"
                        tone="gilt"
                      />
                    </div>
                  </button>
                  <div className="flex gap-1 px-5 pb-3">
                    <button
                      className="text-[10px] tracking-wider uppercase text-ash hover:text-gilt"
                      onClick={() => move(c.id, -1)}
                    >
                      ↑
                    </button>
                    <button
                      className="text-[10px] tracking-wider uppercase text-ash hover:text-gilt"
                      onClick={() => move(c.id, 1)}
                    >
                      ↓
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        {/* Chapter editor */}
        <section className="lg:col-span-8">
          {active ? (
            <ChapterEditor
              key={active.id}
              chapter={active}
              onChange={(patch) => updateChapter(active.id, patch)}
              onDelete={() => {
                if (confirm(`Delete "${active.title}"?`)) {
                  deleteChapter(active.id);
                  setActiveId(ordered[0]?.id ?? null);
                }
              }}
            />
          ) : (
            <p className="text-ash font-serif italic">
              No chapter selected. Add one to begin.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function ChapterEditor({
  chapter,
  onChange,
  onDelete,
}: {
  chapter: ScriptChapter;
  onChange: (patch: Partial<ScriptChapter>) => void;
  onDelete: () => void;
}) {
  const wordCount = chapter.scriptDraft.trim().split(/\s+/).filter(Boolean).length;
  return (
    <div className="panel panel-pad space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="editorial-heading mb-2">
            Chapter {chapter.order}
          </p>
          <input
            className="display-serif text-3xl text-pearl bg-transparent w-full focus:outline-none border-b border-transparent focus:border-gilt"
            value={chapter.title}
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </div>
        <button className="btn btn-danger" onClick={onDelete}>
          Delete
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Status">
          <Select
            value={chapter.status}
            onChange={(v) => onChange({ status: v })}
            options={STATUSES}
          />
        </Field>
        <Field label="Estimated runtime (seconds)">
          <NumberInput
            value={chapter.estimatedRuntimeSeconds}
            onChange={(v) => onChange({ estimatedRuntimeSeconds: v ?? 0 })}
            min={0}
          />
        </Field>
        <Field label="Word count" hint="Rough read time = words ÷ 150 per min">
          <div className="input flex items-center justify-between">
            <span className="font-serif italic">{wordCount} words</span>
            <span className="text-ash text-xs">
              ≈ {Math.round((wordCount / 150) * 60)}s
            </span>
          </div>
        </Field>
      </div>

      <Field label="Purpose of the chapter">
        <TextInput
          value={chapter.purpose}
          onChange={(v) => onChange({ purpose: v })}
        />
      </Field>

      <Field label="Script draft">
        <Textarea
          value={chapter.scriptDraft}
          onChange={(v) => onChange({ scriptDraft: v })}
          rows={12}
        />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Talking-head notes">
          <Textarea
            value={chapter.talkingHeadNotes}
            onChange={(v) => onChange({ talkingHeadNotes: v })}
          />
        </Field>
        <Field label="Voiceover notes">
          <Textarea
            value={chapter.voiceoverNotes}
            onChange={(v) => onChange({ voiceoverNotes: v })}
          />
        </Field>
        <Field label="Visual notes">
          <Textarea
            value={chapter.visualNotes}
            onChange={(v) => onChange({ visualNotes: v })}
          />
        </Field>
        <Field label="B-roll needed">
          <Textarea
            value={chapter.bRollNeeded}
            onChange={(v) => onChange({ bRollNeeded: v })}
          />
        </Field>
        <Field label="Reference clips needed" className="md:col-span-2">
          <Textarea
            value={chapter.referenceClipsNeeded}
            onChange={(v) => onChange({ referenceClipsNeeded: v })}
          />
        </Field>
      </div>
    </div>
  );
}

function HookGenerator() {
  const hooks = useStore((s) => s.hooks);
  const addHook = useStore((s) => s.addHook);
  const updateHook = useStore((s) => s.updateHook);
  const deleteHook = useStore((s) => s.deleteHook);
  const selectHook = useStore((s) => s.selectHook);

  return (
    <div className="panel panel-pad">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="editorial-heading">Hook Generator</p>
          <p className="display-serif text-2xl text-pearl">
            The first line is the whole video.
          </p>
        </div>
      </div>
      <div className="space-y-2">
        {hooks.map((h) => (
          <div
            key={h.id}
            className={cn(
              "flex items-start gap-3 p-3 border rounded-sm",
              h.selected ? "border-gilt bg-gilt/5" : "border-graphite"
            )}
          >
            <button
              className={cn(
                "mt-1 h-4 w-4 rounded-full border flex-shrink-0",
                h.selected
                  ? "bg-gilt border-gilt"
                  : "border-ash hover:border-gilt"
              )}
              onClick={() => selectHook(h.id)}
              aria-label="Select hook"
            />
            <textarea
              className="flex-1 bg-transparent font-serif italic text-pearl text-base focus:outline-none resize-none"
              rows={1}
              value={h.text}
              onChange={(e) => updateHook(h.id, { text: e.target.value })}
            />
            <button
              className="text-ash hover:text-rouge text-xs"
              onClick={() => deleteHook(h.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <form
        className="flex gap-2 mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const v = String(f.get("v") || "").trim();
          if (v) {
            addHook(v);
            (e.currentTarget as HTMLFormElement).reset();
          }
        }}
      >
        <input name="v" className="input" placeholder="Add a new hook idea…" />
        <button className="btn">Add hook</button>
      </form>
    </div>
  );
}
