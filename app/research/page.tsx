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
  RatingSlider,
  Checkbox,
  NumberInput,
} from "@/components/Field";
import type { ResearchSource, SourceType, ID } from "@/lib/types";
import { cn } from "@/lib/utils";

const SOURCE_TYPES: SourceType[] = [
  "official brand page",
  "museum page",
  "article",
  "runway archive",
  "youtube video",
  "interview",
  "book",
  "anime/manga reference",
  "image",
  "clip",
];

type Filter =
  | "all"
  | "official"
  | "runway"
  | "nana"
  | "needs citation"
  | "needs verification";

const empty: Omit<ResearchSource, "id"> = {
  title: "",
  type: "article",
  url: "",
  author: "",
  dateAccessed: new Date().toISOString().slice(0, 10),
  relatedPieceIds: [],
  relatedChapterIds: [],
  notes: "",
  keyFacts: "",
  quote: "",
  reliabilityRating: 3,
  citationNeeded: true,
  needsVerification: false,
  permissionsNotes: "",
};

export default function ResearchPage() {
  return (
    <Hydrated>
      <Research />
    </Hydrated>
  );
}

function Research() {
  const sources = useStore((s) => s.sources);
  const pieces = useStore((s) => s.pieces);
  const chapters = useStore((s) => s.chapters);
  const addSource = useStore((s) => s.addSource);
  const updateSource = useStore((s) => s.updateSource);
  const deleteSource = useStore((s) => s.deleteSource);

  const [filter, setFilter] = useState<Filter>("all");
  const [pieceFilter, setPieceFilter] = useState<string>("all");
  const [chapterFilter, setChapterFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    return sources.filter((s) => {
      if (pieceFilter !== "all" && !s.relatedPieceIds.includes(pieceFilter))
        return false;
      if (
        chapterFilter !== "all" &&
        !s.relatedChapterIds.includes(chapterFilter)
      )
        return false;
      switch (filter) {
        case "official":
          return ["official brand page", "museum page"].includes(s.type);
        case "runway":
          return s.type === "runway archive";
        case "nana":
          return s.type === "anime/manga reference";
        case "needs citation":
          return s.citationNeeded;
        case "needs verification":
          return s.needsVerification;
        default:
          return true;
      }
    });
  }, [sources, filter, pieceFilter, chapterFilter]);

  const editing = sources.find((s) => s.id === editingId);

  return (
    <>
      <PageHeader
        eyebrow="V — Research library"
        title="Citations, quotes, primary sources"
        description="Build a paper trail. Track every article, runway archive, museum page, NANA reference, and image so the video stays honest."
        actions={
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            + Add source
          </button>
        }
      />

      <div className="panel panel-pad mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <p className="label">Filter</p>
          <select
            className="select"
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
          >
            <option value="all">All sources</option>
            <option value="official">Official sources</option>
            <option value="runway">Runway / editorial</option>
            <option value="nana">NANA / anime references</option>
            <option value="needs citation">Needs citation</option>
            <option value="needs verification">Needs verification</option>
          </select>
        </div>
        <div>
          <p className="label">Related piece</p>
          <select
            className="select"
            value={pieceFilter}
            onChange={(e) => setPieceFilter(e.target.value)}
          >
            <option value="all">All pieces</option>
            {pieces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="label">Related chapter</p>
          <select
            className="select"
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
          >
            <option value="all">All chapters</option>
            {chapters
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.order}. {c.title}
                </option>
              ))}
          </select>
        </div>
      </div>

      <p className="editorial-heading mb-4">
        {filtered.length} of {sources.length} sources
      </p>

      <div className="space-y-3">
        {filtered.map((s) => (
          <button
            key={s.id}
            className="panel panel-pad w-full text-left hover:border-gilt/40 transition-colors"
            onClick={() => setEditingId(s.id)}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <p className="display-serif text-xl text-pearl">{s.title}</p>
                <p className="text-xs text-ash mt-1">
                  <span className="tag mr-2">{s.type}</span>
                  {s.author && <>by {s.author} · </>}
                  accessed {s.dateAccessed}
                </p>
                {s.keyFacts && (
                  <p className="text-sm text-pearl/80 font-serif mt-3 line-clamp-2">
                    {s.keyFacts}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-serif italic text-gilt">
                  {s.reliabilityRating}/5
                </span>
                {s.citationNeeded && (
                  <span className="tag tag-burgundy">cite</span>
                )}
                {s.needsVerification && (
                  <span className="tag tag-burgundy">verify</span>
                )}
              </div>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-ash font-serif italic">No sources match.</p>
        )}
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="Log a source"
        title="Add to the bibliography"
      >
        <SourceForm
          initial={empty}
          pieces={pieces}
          chapters={chapters}
          onSubmit={(data) => {
            addSource(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditingId(null)}
        eyebrow="Source"
        title={editing?.title || "Edit source"}
      >
        {editing && (
          <SourceForm
            initial={editing}
            pieces={pieces}
            chapters={chapters}
            onSubmit={(data) => {
              updateSource(editing.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deleteSource(editing.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function SourceForm({
  initial,
  pieces,
  chapters,
  onSubmit,
  onDelete,
}: {
  initial: Omit<ResearchSource, "id"> & { id?: string };
  pieces: { id: ID; name: string }[];
  chapters: { id: ID; title: string; order: number }[];
  onSubmit: (data: Omit<ResearchSource, "id">) => void;
  onDelete?: () => void;
}) {
  const [d, setD] = useState(initial);
  const update = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) =>
    setD((p) => ({ ...p, [k]: v }));

  const togglePiece = (id: string) => {
    update(
      "relatedPieceIds",
      d.relatedPieceIds.includes(id)
        ? d.relatedPieceIds.filter((x) => x !== id)
        : [...d.relatedPieceIds, id]
    );
  };
  const toggleChapter = (id: string) => {
    update(
      "relatedChapterIds",
      d.relatedChapterIds.includes(id)
        ? d.relatedChapterIds.filter((x) => x !== id)
        : [...d.relatedChapterIds, id]
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const { id: _id, ...rest } = d as typeof d & { id?: string };
        onSubmit(rest);
      }}
      className="space-y-5"
    >
      <Field label="Title">
        <TextInput value={d.title} onChange={(v) => update("title", v)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Type">
          <Select
            value={d.type}
            onChange={(v) => update("type", v)}
            options={SOURCE_TYPES}
          />
        </Field>
        <Field label="Author / publication">
          <TextInput value={d.author} onChange={(v) => update("author", v)} />
        </Field>
        <Field label="URL" className="md:col-span-2">
          <TextInput value={d.url} onChange={(v) => update("url", v)} />
        </Field>
        <Field label="Date accessed">
          <input
            type="date"
            className="input"
            value={d.dateAccessed}
            onChange={(e) => update("dateAccessed", e.target.value)}
          />
        </Field>
        <Field label="Reliability">
          <RatingSlider
            value={d.reliabilityRating}
            onChange={(v) => update("reliabilityRating", v)}
            max={5}
          />
        </Field>
      </div>

      <Field label="Key facts">
        <Textarea
          value={d.keyFacts}
          onChange={(v) => update("keyFacts", v)}
          rows={3}
        />
      </Field>
      <Field label="Quote / excerpt">
        <Textarea value={d.quote} onChange={(v) => update("quote", v)} rows={3} />
      </Field>
      <Field label="Notes">
        <Textarea value={d.notes} onChange={(v) => update("notes", v)} />
      </Field>
      <Field label="Permission / fair-use notes">
        <Textarea
          value={d.permissionsNotes}
          onChange={(v) => update("permissionsNotes", v)}
          rows={2}
        />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Checkbox
          checked={d.citationNeeded}
          onChange={(v) => update("citationNeeded", v)}
          label="Citation needed in video"
        />
        <Checkbox
          checked={d.needsVerification}
          onChange={(v) => update("needsVerification", v)}
          label="Needs further verification"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="label">Related pieces</p>
          <div className="panel panel-pad max-h-40 overflow-y-auto space-y-1">
            {pieces.map((p) => (
              <Checkbox
                key={p.id}
                label={p.name}
                checked={d.relatedPieceIds.includes(p.id)}
                onChange={() => togglePiece(p.id)}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="label">Related chapters</p>
          <div className="panel panel-pad max-h-40 overflow-y-auto space-y-1">
            {chapters
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((c) => (
                <Checkbox
                  key={c.id}
                  label={`${c.order}. ${c.title}`}
                  checked={d.relatedChapterIds.includes(c.id)}
                  onChange={() => toggleChapter(c.id)}
                />
              ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-graphite/60">
        {onDelete ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => confirm("Delete this source?") && onDelete()}
          >
            Delete
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn btn-primary">
          Save source
        </button>
      </div>
    </form>
  );
}
