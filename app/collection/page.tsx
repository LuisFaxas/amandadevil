"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import type { Piece, PieceCategory, PieceStatus } from "@/lib/types";
import { PageHeader } from "@/components/PageHeader";
import { Hydrated } from "@/components/Hydrated";
import { Modal } from "@/components/Modal";
import { PieceForm, emptyPiece } from "@/components/PieceForm";
import { formatPrice, cn } from "@/lib/utils";

type ViewMode = "grid" | "table";
type FilterMode =
  | "all"
  | "recommended"
  | "regrets"
  | "needs footage"
  | "needs research";

export default function CollectionPage() {
  return (
    <Hydrated>
      <Collection />
    </Hydrated>
  );
}

function Collection() {
  const pieces = useStore((s) => s.pieces);
  const addPiece = useStore((s) => s.addPiece);
  const updatePiece = useStore((s) => s.updatePiece);
  const deletePiece = useStore((s) => s.deletePiece);

  const [view, setView] = useState<ViewMode>("grid");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<PieceCategory | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PieceStatus | "all">("all");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  const filtered = useMemo(() => {
    return pieces
      .filter((p) =>
        categoryFilter === "all" ? true : p.category === categoryFilter
      )
      .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
      .filter((p) => {
        if (filterMode === "all") return true;
        if (filterMode === "recommended")
          return p.wouldRecommend === "yes" && p.regretLevel === "none";
        if (filterMode === "regrets")
          return p.regretLevel !== "none" && p.regretLevel !== "small regret";
        if (filterMode === "needs footage")
          return !p.filmedFootage.trim() || p.neededFootage.trim().length > 0;
        if (filterMode === "needs research")
          return !p.historicalConnection.trim();
        return true;
      })
      .sort((a, b) => a.purchaseOrder - b.purchaseOrder);
  }, [pieces, categoryFilter, statusFilter, filterMode]);

  const editingPiece = pieces.find((p) => p.id === editingId);
  const nextOrder = pieces.length
    ? Math.max(...pieces.map((p) => p.purchaseOrder)) + 1
    : 1;

  return (
    <>
      <PageHeader
        eyebrow="II — Collection inventory"
        title="The archive"
        description="Every Vivienne Westwood piece, in purchase order. The verdict, the story, and the production state — kept honest."
        actions={
          <>
            <button
              className="btn"
              onClick={() => setView(view === "grid" ? "table" : "grid")}
            >
              {view === "grid" ? "Table view" : "Grid view"}
            </button>
            <button className="btn btn-primary" onClick={() => setCreating(true)}>
              + Add piece
            </button>
          </>
        }
      />

      <div className="panel panel-pad mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="label">Category</p>
            <select
              className="select"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as PieceCategory | "all")
              }
            >
              <option value="all">All categories</option>
              {(
                [
                  "jewelry",
                  "top",
                  "skirt",
                  "dress",
                  "bag",
                  "shoes",
                  "accessory",
                  "other",
                ] as const
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="label">Status</p>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as PieceStatus | "all")
              }
            >
              <option value="all">All statuses</option>
              {(["owned", "sold", "needs repair", "wishlist"] as const).map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <p className="label">Curated view</p>
            <select
              className="select"
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as FilterMode)}
            >
              <option value="all">All pieces</option>
              <option value="recommended">Most recommended</option>
              <option value="regrets">Regrets / lessons learned</option>
              <option value="needs footage">Needs footage</option>
              <option value="needs research">Needs research</option>
            </select>
          </div>
        </div>
      </div>

      <p className="editorial-heading mb-4">
        Showing {filtered.length} of {pieces.length}
      </p>

      {filtered.length === 0 ? (
        <p className="text-ash font-serif italic">No pieces match the filter.</p>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <button
              key={p.id}
              className="grid-card text-left"
              onClick={() => setEditingId(p.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <span className="font-serif italic text-gilt text-xs">
                  {String(p.purchaseOrder).padStart(2, "0")}.
                </span>
                <CategoryTag category={p.category} />
              </div>
              <h3 className="display-serif text-2xl text-pearl leading-tight mb-2">
                {p.name || "(untitled)"}
              </h3>
              <p className="text-xs text-ash mb-4">
                {p.purchaseDate || "—"} · {p.boughtFrom} ·{" "}
                {formatPrice(p.pricePaid)}
              </p>
              <p className="text-sm text-pearl/80 leading-relaxed line-clamp-3 font-serif">
                {p.personalStory || "(no story yet)"}
              </p>
              <div className="divider !my-4" />
              <div className="flex flex-wrap gap-1.5">
                <RegretTag value={p.regretLevel} />
                <RecommendTag value={p.wouldRecommend} />
                {(!p.filmedFootage || p.neededFootage) && (
                  <span className="tag tag-burgundy">Needs footage</span>
                )}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-graphite text-left">
                <Th>#</Th>
                <Th>Name</Th>
                <Th>Category</Th>
                <Th>Bought</Th>
                <Th>Paid</Th>
                <Th>Regret</Th>
                <Th>Recommend</Th>
                <Th>Quality</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-graphite/40 hover:bg-graphite/20 cursor-pointer"
                  onClick={() => setEditingId(p.id)}
                >
                  <Td className="font-serif italic text-gilt">
                    {p.purchaseOrder}
                  </Td>
                  <Td className="text-pearl">{p.name}</Td>
                  <Td className="text-ash capitalize">{p.category}</Td>
                  <Td className="text-ash">{p.purchaseDate}</Td>
                  <Td className="text-ash">{formatPrice(p.pricePaid)}</Td>
                  <Td>
                    <RegretTag value={p.regretLevel} />
                  </Td>
                  <Td>
                    <RecommendTag value={p.wouldRecommend} />
                  </Td>
                  <Td className="text-ash">{p.qualityRating}/10</Td>
                  <Td className="text-ash capitalize">{p.status}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        eyebrow="Catalog new piece"
        title="Add to the archive"
      >
        <PieceForm
          initial={emptyPiece(nextOrder)}
          onSubmit={(data) => {
            addPiece(data);
            setCreating(false);
          }}
        />
      </Modal>

      <Modal
        open={!!editingPiece}
        onClose={() => setEditingId(null)}
        eyebrow={`Piece no. ${editingPiece?.purchaseOrder ?? ""}`}
        title={editingPiece?.name || "Edit piece"}
      >
        {editingPiece && (
          <PieceForm
            initial={editingPiece}
            onSubmit={(data) => {
              updatePiece(editingPiece.id, data);
              setEditingId(null);
            }}
            onDelete={() => {
              deletePiece(editingPiece.id);
              setEditingId(null);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="editorial-heading px-4 py-3 font-medium">{children}</th>
  );
}
function Td({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={cn("px-4 py-3", className)}>{children}</td>;
}

function CategoryTag({ category }: { category: PieceCategory }) {
  return <span className="tag capitalize">{category}</span>;
}
function RegretTag({ value }: { value: Piece["regretLevel"] }) {
  if (value === "none") return <span className="tag tag-pearl">No regret</span>;
  return (
    <span
      className={cn(
        "tag",
        value === "big regret" || value === "medium regret"
          ? "tag-burgundy"
          : "tag-gilt"
      )}
    >
      {value}
    </span>
  );
}
function RecommendTag({ value }: { value: Piece["wouldRecommend"] }) {
  return (
    <span
      className={cn(
        "tag",
        value === "yes" && "tag-gilt",
        value === "no" && "tag-burgundy"
      )}
    >
      {value === "yes" ? "Recommend" : value === "no" ? "Don't" : "Maybe"}
    </span>
  );
}
