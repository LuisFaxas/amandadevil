"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Hydrated } from "@/components/Hydrated";
import { Field, Textarea, Select } from "@/components/Field";
import type { Recommendation } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

export default function SegmentsPage() {
  return (
    <Hydrated>
      <Segments />
    </Hydrated>
  );
}

function Segments() {
  const pieces = useStore((s) => s.pieces);
  const chapters = useStore((s) => s.chapters);
  const updatePiece = useStore((s) => s.updatePiece);
  const ordered = [...pieces].sort((a, b) => a.purchaseOrder - b.purchaseOrder);
  const [activeId, setActiveId] = useState<string | null>(ordered[0]?.id ?? null);
  const active = pieces.find((p) => p.id === activeId);

  return (
    <>
      <PageHeader
        eyebrow="IV — Piece segment builder"
        title="Each piece, treated like a chapter"
        description="One repeatable template per piece. Connect each segment to a script chapter so the video flows in the right order."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3">
          <div className="panel">
            <p className="editorial-heading px-5 py-4 border-b border-graphite/60">
              Pieces
            </p>
            <ol>
              {ordered.map((p) => (
                <li
                  key={p.id}
                  className={cn(
                    "border-b border-graphite/40 last:border-0",
                    activeId === p.id ? "bg-graphite/40" : "hover:bg-smoke/60"
                  )}
                >
                  <button
                    className="text-left px-5 py-3 w-full"
                    onClick={() => setActiveId(p.id)}
                  >
                    <p className="text-xs font-serif italic text-gilt">
                      {String(p.purchaseOrder).padStart(2, "0")}.
                    </p>
                    <p className="text-sm text-pearl">{p.name}</p>
                    <p className="text-[11px] text-ash capitalize mt-0.5">
                      {p.category}
                    </p>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <section className="lg:col-span-9">
          {active ? (
            <div className="panel panel-pad space-y-6">
              <div>
                <p className="editorial-heading mb-2">
                  Segment for piece no. {active.purchaseOrder}
                </p>
                <h2 className="display-serif text-3xl text-pearl">
                  {active.name}
                </h2>
                <p className="text-ash text-sm mt-1">
                  {active.purchaseDate} · {formatPrice(active.pricePaid)} ·{" "}
                  {active.boughtFrom}
                </p>
              </div>

              <Field label="Linked script chapter">
                <select
                  className="select"
                  value={active.scriptChapterId ?? ""}
                  onChange={(e) =>
                    updatePiece(active.id, {
                      scriptChapterId: e.target.value || null,
                    })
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

              <SegmentRow
                label="What is the piece?"
                value={active.material}
                onChange={(v) => updatePiece(active.id, { material: v })}
              />
              <SegmentRow
                label="Why did I buy it?"
                value={active.personalStory}
                onChange={(v) => updatePiece(active.id, { personalStory: v })}
              />
              <SegmentRow
                label="What does it connect to historically?"
                value={active.historicalConnection}
                onChange={(v) =>
                  updatePiece(active.id, { historicalConnection: v })
                }
              />
              <SegmentRow
                label="What does it connect to personally? (NANA, music, memory…)"
                value={active.nanaConnection}
                onChange={(v) =>
                  updatePiece(active.id, { nanaConnection: v })
                }
              />
              <SegmentRow
                label="How does it fit?"
                value={active.fitNotes}
                onChange={(v) => updatePiece(active.id, { fitNotes: v })}
              />
              <SegmentRow
                label="How wearable is it?"
                value={active.stylingVersatility}
                onChange={(v) =>
                  updatePiece(active.id, { stylingVersatility: v })
                }
              />
              <SegmentRow
                label="What would I style it with?"
                value={active.stylingNotes}
                onChange={(v) => updatePiece(active.id, { stylingNotes: v })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Do I regret it?">
                  <Select
                    value={active.regretLevel}
                    onChange={(v) =>
                      updatePiece(active.id, { regretLevel: v })
                    }
                    options={["none", "small regret", "medium regret", "big regret"]}
                  />
                </Field>
                <Field label="Would I recommend it?">
                  <Select
                    value={active.wouldRecommend}
                    onChange={(v) =>
                      updatePiece(active.id, { wouldRecommend: v as Recommendation })
                    }
                    options={["yes", "no", "maybe"]}
                  />
                </Field>
              </div>

              <SegmentRow
                label="Visuals during this section"
                value={active.neededFootage}
                onChange={(v) =>
                  updatePiece(active.id, { neededFootage: v })
                }
              />
              <SegmentRow
                label="Source / reference clips"
                value={active.runwayReferences}
                onChange={(v) =>
                  updatePiece(active.id, { runwayReferences: v })
                }
              />
              <SegmentRow
                label="Final verdict (the takeaway viewers leave with)"
                value={active.viewerTakeaway}
                onChange={(v) =>
                  updatePiece(active.id, { viewerTakeaway: v })
                }
              />
            </div>
          ) : (
            <p className="text-ash font-serif italic">
              Add pieces in the Collection page first.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function SegmentRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field label={label}>
      <Textarea value={value} onChange={onChange} rows={3} />
    </Field>
  );
}
