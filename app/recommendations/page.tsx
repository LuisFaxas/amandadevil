"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Hydrated } from "@/components/Hydrated";
import { Field, Textarea, Select, RatingSlider } from "@/components/Field";
import type { Recommendation } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { useState } from "react";

export default function RecsPage() {
  return (
    <Hydrated>
      <Recs />
    </Hydrated>
  );
}

function Recs() {
  const pieces = useStore((s) => s.pieces);
  const updatePiece = useStore((s) => s.updatePiece);
  const ordered = [...pieces].sort((a, b) => a.purchaseOrder - b.purchaseOrder);
  const [activeId, setActiveId] = useState<string | null>(ordered[0]?.id ?? null);
  const active = pieces.find((p) => p.id === activeId);

  return (
    <>
      <PageHeader
        eyebrow="IX — Viewer value matrix"
        title="Useful, not just personal"
        description="Each piece, distilled into the practical advice the viewer actually came for: who it's for, who it isn't, full price vs. secondhand, and the takeaway."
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
                    className="w-full text-left px-5 py-3"
                    onClick={() => setActiveId(p.id)}
                  >
                    <p className="text-sm text-pearl">{p.name}</p>
                    <p className="text-[11px] text-ash mt-0.5">
                      {formatPrice(p.pricePaid)} ·{" "}
                      <span className="font-serif italic text-gilt">
                        {p.personalRating}/10
                      </span>
                    </p>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <section className="lg:col-span-9">
          {active ? (
            <div className="panel panel-pad space-y-5">
              <header>
                <p className="editorial-heading mb-1">
                  Verdict for piece no. {active.purchaseOrder}
                </p>
                <h2 className="display-serif text-3xl text-pearl">
                  {active.name}
                </h2>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Best for">
                  <Textarea
                    value={active.bestFor}
                    onChange={(v) => updatePiece(active.id, { bestFor: v })}
                    rows={2}
                  />
                </Field>
                <Field label="Not good for">
                  <Textarea
                    value={active.notGoodFor}
                    onChange={(v) => updatePiece(active.id, { notGoodFor: v })}
                    rows={2}
                  />
                </Field>
                <Field label="Price / value opinion">
                  <Textarea
                    value={active.priceValueOpinion}
                    onChange={(v) =>
                      updatePiece(active.id, { priceValueOpinion: v })
                    }
                    rows={2}
                  />
                </Field>
                <Field label="Quality opinion">
                  <Textarea
                    value={active.qualityOpinion}
                    onChange={(v) =>
                      updatePiece(active.id, { qualityOpinion: v })
                    }
                    rows={2}
                  />
                </Field>
                <Field label="Material concerns">
                  <Textarea
                    value={active.materialConcerns}
                    onChange={(v) =>
                      updatePiece(active.id, { materialConcerns: v })
                    }
                    rows={2}
                  />
                </Field>
                <Field label="Secondhand notes">
                  <Textarea
                    value={active.secondhandNotes}
                    onChange={(v) =>
                      updatePiece(active.id, { secondhandNotes: v })
                    }
                    rows={2}
                  />
                </Field>
                <Field label="Styling versatility">
                  <Textarea
                    value={active.stylingVersatility}
                    onChange={(v) =>
                      updatePiece(active.id, { stylingVersatility: v })
                    }
                    rows={2}
                  />
                </Field>
                <Field label="Viewer takeaway (the line they'll quote)">
                  <Textarea
                    value={active.viewerTakeaway}
                    onChange={(v) =>
                      updatePiece(active.id, { viewerTakeaway: v })
                    }
                    rows={2}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field label="Recommend full price?">
                  <Select
                    value={active.recommendFullPrice}
                    onChange={(v) =>
                      updatePiece(active.id, {
                        recommendFullPrice: v as Recommendation,
                      })
                    }
                    options={["yes", "no", "maybe"]}
                  />
                </Field>
                <Field label="Recommend secondhand?">
                  <Select
                    value={active.recommendSecondhand}
                    onChange={(v) =>
                      updatePiece(active.id, {
                        recommendSecondhand: v as Recommendation,
                      })
                    }
                    options={["yes", "no", "maybe"]}
                  />
                </Field>
                <Field label="Personal rating">
                  <RatingSlider
                    value={active.personalRating}
                    onChange={(v) =>
                      updatePiece(active.id, { personalRating: v })
                    }
                  />
                </Field>
              </div>
            </div>
          ) : (
            <p className="text-ash font-serif italic">No pieces yet.</p>
          )}
        </section>
      </div>
    </>
  );
}
