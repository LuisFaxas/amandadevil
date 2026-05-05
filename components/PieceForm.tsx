"use client";

import { useEffect, useState } from "react";
import type {
  Piece,
  PieceCategory,
  PieceStatus,
  RegretLevel,
  Recommendation,
  BoughtFrom,
  WearFrequency,
  ProductionStatus,
} from "@/lib/types";
import {
  Field,
  TextInput,
  NumberInput,
  Select,
  Textarea,
  RatingSlider,
} from "./Field";
import { useStore } from "@/lib/store";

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
const STATUSES: PieceStatus[] = ["owned", "sold", "needs repair", "wishlist"];
const REGRETS: RegretLevel[] = ["none", "small regret", "medium regret", "big regret"];
const RECS: Recommendation[] = ["yes", "no", "maybe"];
const BOUGHT: BoughtFrom[] = ["official site", "secondhand", "sale", "gift", "other"];
const FREQ: WearFrequency[] = ["never", "rarely", "occasionally", "often", "constantly"];
const PROD: ProductionStatus[] = [
  "not started",
  "drafting",
  "needs research",
  "ready to record",
  "recorded",
  "edited",
];

export const emptyPiece = (purchaseOrder: number): Omit<Piece, "id"> => ({
  name: "",
  category: "jewelry",
  purchaseOrder,
  purchaseDate: "",
  retailPrice: null,
  pricePaid: null,
  boughtFrom: "official site",
  material: "",
  condition: "",
  status: "owned",
  wearFrequency: "occasionally",
  sentimentalValue: 5,
  practicalRating: 5,
  qualityRating: 5,
  regretLevel: "none",
  wouldRecommend: "maybe",
  wouldBuyAgain: "maybe",
  stylingNotes: "",
  personalStory: "",
  historicalConnection: "",
  nanaConnection: "",
  runwayReferences: "",
  fitNotes: "",
  neededFootage: "",
  filmedFootage: "",
  voiceoverStatus: "not started",
  editingStatus: "not started",
  scriptChapterId: null,
  bestFor: "",
  notGoodFor: "",
  priceValueOpinion: "",
  qualityOpinion: "",
  materialConcerns: "",
  secondhandNotes: "",
  stylingVersatility: "",
  recommendFullPrice: "maybe",
  recommendSecondhand: "maybe",
  personalRating: 5,
  viewerTakeaway: "",
});

interface Props {
  initial: Omit<Piece, "id"> & { id?: string };
  onSubmit: (data: Omit<Piece, "id">) => void;
  onDelete?: () => void;
}

export function PieceForm({ initial, onSubmit, onDelete }: Props) {
  const chapters = useStore((s) => s.chapters);
  const [d, setD] = useState(initial);

  useEffect(() => setD(initial), [initial]);

  const update = <K extends keyof typeof d>(key: K, value: (typeof d)[K]) =>
    setD((prev) => ({ ...prev, [key]: value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const { id: _id, ...rest } = d as typeof d & { id?: string };
        onSubmit(rest);
      }}
      className="space-y-6"
    >
      <section>
        <p className="editorial-heading mb-3">Identity</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Item name" className="md:col-span-2">
            <TextInput value={d.name} onChange={(v) => update("name", v)} />
          </Field>
          <Field label="Purchase order #">
            <NumberInput
              value={d.purchaseOrder}
              onChange={(v) => update("purchaseOrder", v ?? 0)}
              min={0}
            />
          </Field>
          <Field label="Category">
            <Select
              value={d.category}
              onChange={(v) => update("category", v)}
              options={CATEGORIES}
            />
          </Field>
          <Field label="Status">
            <Select
              value={d.status}
              onChange={(v) => update("status", v)}
              options={STATUSES}
            />
          </Field>
          <Field label="Wear frequency">
            <Select
              value={d.wearFrequency}
              onChange={(v) => update("wearFrequency", v)}
              options={FREQ}
            />
          </Field>
        </div>
      </section>

      <section>
        <p className="editorial-heading mb-3">Acquisition</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Purchase date / era">
            <TextInput
              value={d.purchaseDate}
              onChange={(v) => update("purchaseDate", v)}
              placeholder="2022, circa 2018, etc."
            />
          </Field>
          <Field label="Retail price (USD)">
            <NumberInput
              value={d.retailPrice}
              onChange={(v) => update("retailPrice", v)}
            />
          </Field>
          <Field label="Price paid (USD)">
            <NumberInput
              value={d.pricePaid}
              onChange={(v) => update("pricePaid", v)}
            />
          </Field>
          <Field label="Bought from">
            <Select
              value={d.boughtFrom}
              onChange={(v) => update("boughtFrom", v)}
              options={BOUGHT}
            />
          </Field>
          <Field label="Material" className="md:col-span-2">
            <TextInput
              value={d.material}
              onChange={(v) => update("material", v)}
            />
          </Field>
          <Field label="Condition" className="md:col-span-3">
            <TextInput
              value={d.condition}
              onChange={(v) => update("condition", v)}
            />
          </Field>
        </div>
      </section>

      <section>
        <p className="editorial-heading mb-3">Ratings & verdict</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Sentimental value">
            <RatingSlider
              value={d.sentimentalValue}
              onChange={(v) => update("sentimentalValue", v)}
            />
          </Field>
          <Field label="Practical / wearability">
            <RatingSlider
              value={d.practicalRating}
              onChange={(v) => update("practicalRating", v)}
            />
          </Field>
          <Field label="Quality">
            <RatingSlider
              value={d.qualityRating}
              onChange={(v) => update("qualityRating", v)}
            />
          </Field>
          <Field label="Personal rating (final)">
            <RatingSlider
              value={d.personalRating}
              onChange={(v) => update("personalRating", v)}
            />
          </Field>
          <Field label="Regret level">
            <Select
              value={d.regretLevel}
              onChange={(v) => update("regretLevel", v)}
              options={REGRETS}
            />
          </Field>
          <Field label="Would I recommend?">
            <Select
              value={d.wouldRecommend}
              onChange={(v) => update("wouldRecommend", v)}
              options={RECS}
            />
          </Field>
          <Field label="Would I buy again?">
            <Select
              value={d.wouldBuyAgain}
              onChange={(v) => update("wouldBuyAgain", v)}
              options={RECS}
            />
          </Field>
          <Field label="Recommend at full price?">
            <Select
              value={d.recommendFullPrice}
              onChange={(v) => update("recommendFullPrice", v)}
              options={RECS}
            />
          </Field>
          <Field label="Recommend secondhand?">
            <Select
              value={d.recommendSecondhand}
              onChange={(v) => update("recommendSecondhand", v)}
              options={RECS}
            />
          </Field>
        </div>
      </section>

      <section>
        <p className="editorial-heading mb-3">Story & connections</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Personal story" className="md:col-span-2">
            <Textarea
              value={d.personalStory}
              onChange={(v) => update("personalStory", v)}
            />
          </Field>
          <Field label="Historical / design connection">
            <Textarea
              value={d.historicalConnection}
              onChange={(v) => update("historicalConnection", v)}
            />
          </Field>
          <Field label="NANA / anime connection">
            <Textarea
              value={d.nanaConnection}
              onChange={(v) => update("nanaConnection", v)}
            />
          </Field>
          <Field label="Runway / editorial references">
            <Textarea
              value={d.runwayReferences}
              onChange={(v) => update("runwayReferences", v)}
            />
          </Field>
          <Field label="Styling notes">
            <Textarea
              value={d.stylingNotes}
              onChange={(v) => update("stylingNotes", v)}
            />
          </Field>
          <Field label="Fit & comfort notes" className="md:col-span-2">
            <Textarea
              value={d.fitNotes}
              onChange={(v) => update("fitNotes", v)}
            />
          </Field>
        </div>
      </section>

      <section>
        <p className="editorial-heading mb-3">Production</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Needed footage">
            <Textarea
              value={d.neededFootage}
              onChange={(v) => update("neededFootage", v)}
              rows={3}
            />
          </Field>
          <Field label="Footage already filmed">
            <Textarea
              value={d.filmedFootage}
              onChange={(v) => update("filmedFootage", v)}
              rows={3}
            />
          </Field>
          <Field label="Voiceover status">
            <Select
              value={d.voiceoverStatus}
              onChange={(v) => update("voiceoverStatus", v)}
              options={PROD}
            />
          </Field>
          <Field label="Editing status">
            <Select
              value={d.editingStatus}
              onChange={(v) => update("editingStatus", v)}
              options={PROD}
            />
          </Field>
          <Field label="Connected script chapter" className="md:col-span-2">
            <select
              className="select"
              value={d.scriptChapterId ?? ""}
              onChange={(e) =>
                update("scriptChapterId", e.target.value || null)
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
      </section>

      <section>
        <p className="editorial-heading mb-3">Recommendation matrix</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Best for">
            <Textarea value={d.bestFor} onChange={(v) => update("bestFor", v)} rows={2} />
          </Field>
          <Field label="Not good for">
            <Textarea
              value={d.notGoodFor}
              onChange={(v) => update("notGoodFor", v)}
              rows={2}
            />
          </Field>
          <Field label="Price / value opinion">
            <Textarea
              value={d.priceValueOpinion}
              onChange={(v) => update("priceValueOpinion", v)}
              rows={2}
            />
          </Field>
          <Field label="Quality opinion">
            <Textarea
              value={d.qualityOpinion}
              onChange={(v) => update("qualityOpinion", v)}
              rows={2}
            />
          </Field>
          <Field label="Material concerns">
            <Textarea
              value={d.materialConcerns}
              onChange={(v) => update("materialConcerns", v)}
              rows={2}
            />
          </Field>
          <Field label="Secondhand buying notes">
            <Textarea
              value={d.secondhandNotes}
              onChange={(v) => update("secondhandNotes", v)}
              rows={2}
            />
          </Field>
          <Field label="Styling versatility">
            <Textarea
              value={d.stylingVersatility}
              onChange={(v) => update("stylingVersatility", v)}
              rows={2}
            />
          </Field>
          <Field label="Viewer takeaway">
            <Textarea
              value={d.viewerTakeaway}
              onChange={(v) => update("viewerTakeaway", v)}
              rows={2}
            />
          </Field>
        </div>
      </section>

      <div className="flex items-center justify-between pt-4 border-t border-graphite/60">
        {onDelete ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (confirm("Delete this piece?")) onDelete();
            }}
          >
            Delete piece
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn btn-primary">
          Save piece
        </button>
      </div>
    </form>
  );
}
