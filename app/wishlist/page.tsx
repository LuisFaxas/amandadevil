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
  Checkbox,
} from "@/components/Field";
import type { WishlistItem, FilmingPriority, PieceCategory } from "@/lib/types";
import { formatPrice, cn } from "@/lib/utils";

const CATEGORIES: PieceCategory[] = [
  "jewelry",
  "top",
  "skirt",
  "dress",
  "bag",
  "shoes",
  "accessory",
  "other",
];
const PRIORITIES: FilmingPriority[] = ["low", "medium", "high"];
const STATUSES: WishlistItem["status"][] = [
  "wishlist",
  "saved",
  "purchased",
  "abandoned",
];
const SOURCES: WishlistItem["retailOrSecondhand"][] = [
  "retail",
  "secondhand",
  "either",
];

const empty: Omit<WishlistItem, "id"> = {
  name: "",
  category: "jewelry",
  whyIWantIt: "",
  retailOrSecondhand: "either",
  targetPrice: null,
  researchNotes: "",
  designReason: "",
  priority: "medium",
  avoidImpulse: true,
  fitsWardrobe: "",
  status: "wishlist",
};

export default function WishlistPage() {
  return (
    <Hydrated>
      <Wishlist />
    </Hydrated>
  );
}

function Wishlist() {
  const wishlist = useStore((s) => s.wishlist);
  const addWishlistItem = useStore((s) => s.addWishlistItem);
  const updateWishlistItem = useStore((s) => s.updateWishlistItem);
  const deleteWishlistItem = useStore((s) => s.deleteWishlistItem);

  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = wishlist.find((w) => w.id === editingId);

  return (
    <>
      <PageHeader
        eyebrow="X — Wishlist & future"
        title="What I'm researching, not buying"
        description="Vivienne wanted us to buy less and choose well. This is the holding pen — every piece I'm considering, with the patience to wait for it."
        actions={
          <button className="btn btn-primary" onClick={() => setCreating(true)}>
            + Add wish
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {wishlist.map((w) => (
          <button
            key={w.id}
            className="grid-card text-left"
            onClick={() => setEditingId(w.id)}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="tag capitalize">{w.category}</span>
              <span
                className={cn(
                  "tag",
                  w.priority === "high" && "tag-burgundy",
                  w.priority === "medium" && "tag-gilt"
                )}
              >
                {w.priority}
              </span>
            </div>
            <h3 className="display-serif text-2xl text-pearl mb-1">{w.name}</h3>
            <p className="text-xs text-ash mb-3">
              {w.retailOrSecondhand} · target {formatPrice(w.targetPrice)} ·{" "}
              {w.status}
            </p>
            <p className="text-sm text-pearl/80 font-serif line-clamp-3">
              {w.whyIWantIt}
            </p>
            {w.avoidImpulse && (
              <p className="mt-3 text-[11px] tracking-wider uppercase text-gilt">
                Patience required
              </p>
            )}
          </button>
        ))}
      </div>
      {wishlist.length === 0 && (
        <p className="text-ash font-serif italic">No wishes yet.</p>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="New wish"
        title="Add to the wishlist"
      >
        <WishForm
          initial={empty}
          onSubmit={(data) => {
            addWishlistItem(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editing}
        onClose={() => setEditingId(null)}
        eyebrow="Wish"
        title={editing?.name || ""}
      >
        {editing && (
          <WishForm
            initial={editing}
            onSubmit={(data) => {
              updateWishlistItem(editing.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deleteWishlistItem(editing.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function WishForm({
  initial,
  onSubmit,
  onDelete,
}: {
  initial: Omit<WishlistItem, "id"> & { id?: string };
  onSubmit: (data: Omit<WishlistItem, "id">) => void;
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
      <Field label="Item name">
        <TextInput value={d.name} onChange={(v) => update("name", v)} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Category">
          <Select
            value={d.category}
            onChange={(v) => update("category", v)}
            options={CATEGORIES}
          />
        </Field>
        <Field label="Source preference">
          <Select
            value={d.retailOrSecondhand}
            onChange={(v) => update("retailOrSecondhand", v)}
            options={SOURCES}
          />
        </Field>
        <Field label="Target price (USD)">
          <NumberInput
            value={d.targetPrice}
            onChange={(v) => update("targetPrice", v)}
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
        <div className="flex items-end pb-2">
          <Checkbox
            checked={d.avoidImpulse}
            onChange={(v) => update("avoidImpulse", v)}
            label="Avoid impulse buying"
          />
        </div>
      </div>
      <Field label="Why I want it">
        <Textarea
          value={d.whyIWantIt}
          onChange={(v) => update("whyIWantIt", v)}
        />
      </Field>
      <Field label="Design / construction reason">
        <Textarea
          value={d.designReason}
          onChange={(v) => update("designReason", v)}
          rows={2}
        />
      </Field>
      <Field label="Research notes">
        <Textarea
          value={d.researchNotes}
          onChange={(v) => update("researchNotes", v)}
          rows={2}
        />
      </Field>
      <Field label="How it fits my wardrobe">
        <Textarea
          value={d.fitsWardrobe}
          onChange={(v) => update("fitsWardrobe", v)}
          rows={2}
        />
      </Field>
      <div className="flex items-center justify-between pt-4 border-t border-graphite/60">
        {onDelete ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => confirm("Delete wish?") && onDelete()}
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
