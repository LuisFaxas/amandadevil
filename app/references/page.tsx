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
  ReferenceClip,
  ReferenceType,
  RiskLevel,
  ReferenceStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPES: ReferenceType[] = [
  "runway clip",
  "editorial photo",
  "music video",
  "anime clip",
  "manga panel",
  "interview",
  "website image",
  "other",
];
const RISKS: RiskLevel[] = ["low", "medium", "high"];
const STATUSES: ReferenceStatus[] = [
  "considering",
  "saved externally",
  "used in edit",
  "replaced",
  "removed",
];

const empty: Omit<ReferenceClip, "id"> = {
  title: "",
  sourceUrl: "",
  ownerPlatform: "",
  type: "editorial photo",
  intendedSection: "",
  appearsForSeconds: 3,
  purposeOfUse: "commentary, education",
  myCommentary: "",
  riskLevel: "low",
  alternative: "",
  status: "considering",
};

export default function ReferencesPage() {
  return (
    <Hydrated>
      <References />
    </Hydrated>
  );
}

function References() {
  const refs = useStore((s) => s.references);
  const addReference = useStore((s) => s.addReference);
  const updateReference = useStore((s) => s.updateReference);
  const deleteReference = useStore((s) => s.deleteReference);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const editing = refs.find((r) => r.id === editingId);

  return (
    <>
      <PageHeader
        eyebrow="VI — Reference clip & copyright tracker"
        title="Borrowed images, used carefully"
        description="A planning log only. The app does not download or store copyrighted media — you save sources externally and document your commentary, fair-use intent, and risk level here."
        actions={
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            + Log reference
          </button>
        }
      />

      <div className="panel panel-pad mb-6 border-burgundy/40">
        <p className="editorial-heading text-rouge mb-2">Note</p>
        <p className="text-sm text-pearl/80 leading-relaxed">
          This tracker exists to help plan ethical, transformative use of
          third-party material — not to harvest it. Save anything you reference
          to your own files outside this app, write meaningful commentary that
          adds to the work, and treat anything marked{" "}
          <span className="tag tag-burgundy">high</span> risk as a candidate
          for replacement.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {refs.map((r) => (
          <button
            key={r.id}
            onClick={() => setEditingId(r.id)}
            className="grid-card text-left"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <p className="display-serif text-lg text-pearl">{r.title}</p>
              <span
                className={cn(
                  "tag",
                  r.riskLevel === "high" && "tag-burgundy",
                  r.riskLevel === "medium" && "tag-gilt"
                )}
              >
                {r.riskLevel} risk
              </span>
            </div>
            <p className="text-xs text-ash">
              <span className="tag mr-2">{r.type}</span>
              {r.ownerPlatform}
            </p>
            {r.myCommentary && (
              <p className="mt-3 text-sm text-pearl/80 line-clamp-2 font-serif">
                {r.myCommentary}
              </p>
            )}
            <div className="mt-3 flex justify-between text-[11px] text-ash">
              <span>{r.intendedSection || "—"}</span>
              <span>{r.appearsForSeconds}s · {r.status}</span>
            </div>
          </button>
        ))}
      </div>
      {refs.length === 0 && (
        <p className="text-ash font-serif italic">No references logged yet.</p>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="New reference"
        title="Log a reference clip"
      >
        <RefForm
          initial={empty}
          onSubmit={(data) => {
            addReference(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditingId(null)}
        eyebrow="Reference"
        title={editing?.title || ""}
      >
        {editing && (
          <RefForm
            initial={editing}
            onSubmit={(data) => {
              updateReference(editing.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deleteReference(editing.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function RefForm({
  initial,
  onSubmit,
  onDelete,
}: {
  initial: Omit<ReferenceClip, "id"> & { id?: string };
  onSubmit: (data: Omit<ReferenceClip, "id">) => void;
  onDelete?: () => void;
}) {
  const [d, setD] = useState(initial);
  const update = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) =>
    setD((p) => ({ ...p, [k]: v }));
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const { id: _id, ...rest } = d as typeof d & { id?: string };
        onSubmit(rest);
      }}
    >
      <Field label="Title">
        <TextInput value={d.title} onChange={(v) => update("title", v)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Type">
          <Select
            value={d.type}
            onChange={(v) => update("type", v)}
            options={TYPES}
          />
        </Field>
        <Field label="Owner / platform">
          <TextInput
            value={d.ownerPlatform}
            onChange={(v) => update("ownerPlatform", v)}
          />
        </Field>
        <Field label="Source URL" className="md:col-span-2">
          <TextInput
            value={d.sourceUrl}
            onChange={(v) => update("sourceUrl", v)}
          />
        </Field>
        <Field label="Intended section">
          <TextInput
            value={d.intendedSection}
            onChange={(v) => update("intendedSection", v)}
          />
        </Field>
        <Field label="Appears for (seconds)">
          <NumberInput
            value={d.appearsForSeconds}
            onChange={(v) => update("appearsForSeconds", v ?? 0)}
            min={0}
          />
        </Field>
        <Field label="Risk level">
          <Select
            value={d.riskLevel}
            onChange={(v) => update("riskLevel", v)}
            options={RISKS}
          />
        </Field>
        <Field label="Status">
          <Select
            value={d.status}
            onChange={(v) => update("status", v)}
            options={STATUSES}
          />
        </Field>
        <Field label="Purpose of use" className="md:col-span-2">
          <TextInput
            value={d.purposeOfUse}
            onChange={(v) => update("purposeOfUse", v)}
            placeholder="commentary, critique, comparison, education…"
          />
        </Field>
      </div>
      <Field label="My commentary (what does this clip add to the video?)">
        <Textarea
          value={d.myCommentary}
          onChange={(v) => update("myCommentary", v)}
        />
      </Field>
      <Field label="Alternative if I can't use this">
        <Textarea
          value={d.alternative}
          onChange={(v) => update("alternative", v)}
          rows={2}
        />
      </Field>
      <div className="flex items-center justify-between pt-4 border-t border-graphite/60">
        {onDelete ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => confirm("Delete reference?") && onDelete()}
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
