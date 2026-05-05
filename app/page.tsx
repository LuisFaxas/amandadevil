"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { computeCompletion, formatRuntime, pct } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { Hydrated } from "@/components/Hydrated";
import { Textarea, TextInput } from "@/components/Field";

export default function DashboardPage() {
  return (
    <Hydrated>
      <Dashboard />
    </Hydrated>
  );
}

function Dashboard() {
  const pieces = useStore((s) => s.pieces);
  const chapters = useStore((s) => s.chapters);
  const tasks = useStore((s) => s.tasks);
  const sources = useStore((s) => s.sources);
  const meta = useStore((s) => s.meta);
  const updateMeta = useStore((s) => s.updateMeta);
  const resetToSeed = useStore((s) => s.resetToSeed);
  const clearAll = useStore((s) => s.clearAll);

  const stats = computeCompletion(pieces, chapters, tasks);
  const totalRuntime = chapters.reduce(
    (sum, c) => sum + c.estimatedRuntimeSeconds,
    0
  );
  const piecesNeedingFootage = pieces.filter(
    (p) => !p.filmedFootage.trim() || p.neededFootage.trim().length > 0
  ).length;
  const upcomingTasks = [...tasks]
    .filter((t) => t.status !== "done")
    .sort((a, b) => (a.dueDate || "z").localeCompare(b.dueDate || "z"))
    .slice(0, 6);
  const selectedHook = useStore((s) => s.hooks).find((h) => h.selected);

  return (
    <>
      <PageHeader
        eyebrow="Project file no. 001 — Westwood"
        title="The dashboard"
        description="A quiet workspace for a loud collection. Everything you need to plan, write, film, and edit the Vivienne Westwood archive video lives here."
        actions={
          <>
            <button
              className="btn"
              onClick={() => {
                if (
                  confirm("Reset the app to the original sample data? This will overwrite your edits.")
                ) {
                  resetToSeed();
                }
              }}
            >
              Reset to sample
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                if (confirm("Clear everything? This deletes all your data.")) {
                  clearAll();
                }
              }}
            >
              Clear all
            </button>
          </>
        }
      />

      {/* Hero stat */}
      <div className="panel panel-pad mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-1">
            <p className="editorial-heading mb-3">Overall completion</p>
            <p className="display-serif text-7xl text-pearl leading-none">
              {pct(stats.overall)}
            </p>
            <p className="mt-4 text-sm text-ash leading-relaxed">
              Estimated final runtime:{" "}
              <span className="text-pearl font-serif italic">
                {formatRuntime(totalRuntime)}
              </span>{" "}
              across {chapters.length} chapters.
            </p>
          </div>
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            <ProgressBar value={stats.script} label="Script" />
            <ProgressBar value={stats.research} label="Research" />
            <ProgressBar value={stats.filming} label="Filming" />
            <ProgressBar value={stats.voiceover} label="Voiceover" />
            <ProgressBar value={stats.editing} label="Editing" />
          </div>
        </div>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard label="Pieces cataloged" value={pieces.length} href="/collection" />
        <StatCard label="Sources logged" value={sources.length} href="/research" />
        <StatCard
          label="Pieces needing footage"
          value={piecesNeedingFootage}
          href="/filming"
          tone="rouge"
        />
        <StatCard
          label="Open tasks"
          value={tasks.filter((t) => t.status !== "done").length}
          href="/tasks"
        />
      </div>

      {/* Two-column lower */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="panel panel-pad">
          <p className="editorial-heading mb-3">Selected hook</p>
          <p className="display-serif text-2xl text-pearl leading-snug">
            {selectedHook?.text ?? "(none selected — go to Script Builder)"}
          </p>
          <Link href="/script" className="btn btn-ghost mt-4">
            Open Script Builder →
          </Link>
        </div>

        <div className="panel panel-pad lg:col-span-2">
          <p className="editorial-heading mb-3">Cold open idea</p>
          <Textarea
            value={meta.coldOpenIdea}
            onChange={(v) => updateMeta({ coldOpenIdea: v })}
            rows={4}
          />
          <p className="editorial-heading mt-6 mb-3">Working title</p>
          <TextInput
            value={meta.selectedTitle}
            onChange={(v) => updateMeta({ selectedTitle: v })}
            placeholder="The chosen title..."
          />
          <p className="editorial-heading mt-6 mb-3">Title ideas</p>
          <ul className="space-y-2">
            {meta.videoTitleIdeas.map((t, i) => (
              <li
                key={i}
                className="flex items-start justify-between gap-3 text-sm text-pearl"
              >
                <span className="font-serif italic">— {t}</span>
                <button
                  className="text-ash hover:text-rouge text-xs"
                  onClick={() =>
                    updateMeta({
                      videoTitleIdeas: meta.videoTitleIdeas.filter(
                        (_, j) => j !== i
                      ),
                    })
                  }
                >
                  remove
                </button>
              </li>
            ))}
          </ul>
          <AddTitleInput
            onAdd={(v) =>
              updateMeta({ videoTitleIdeas: [...meta.videoTitleIdeas, v] })
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="panel panel-pad">
          <div className="flex items-center justify-between mb-4">
            <p className="editorial-heading">Next best actions</p>
            <span className="tag">{meta.nextActions.length}</span>
          </div>
          <ol className="space-y-3">
            {meta.nextActions.map((a, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-pearl"
              >
                <span className="font-serif italic text-gilt w-6">
                  {String(i + 1).padStart(2, "0")}.
                </span>
                <span className="flex-1 leading-relaxed">{a}</span>
                <button
                  className="text-ash hover:text-rouge text-xs"
                  onClick={() =>
                    updateMeta({
                      nextActions: meta.nextActions.filter((_, j) => j !== i),
                    })
                  }
                >
                  done
                </button>
              </li>
            ))}
          </ol>
          <AddActionInput
            onAdd={(v) =>
              updateMeta({ nextActions: [...meta.nextActions, v] })
            }
          />
        </div>

        <div className="panel panel-pad">
          <div className="flex items-center justify-between mb-4">
            <p className="editorial-heading">Upcoming tasks</p>
            <Link href="/tasks" className="text-xs tracking-wider text-gilt hover:underline">
              view all →
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-ash text-sm font-serif italic">All clear.</p>
          ) : (
            <ul className="space-y-3">
              {upcomingTasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-start justify-between gap-4 border-b border-graphite/50 pb-3 last:border-0"
                >
                  <div>
                    <p className="text-sm text-pearl">{t.title}</p>
                    <p className="text-[11px] text-ash mt-0.5">
                      <span className="tag mr-2">{t.category}</span>
                      due {t.dueDate || "—"}
                    </p>
                  </div>
                  <span
                    className={`tag ${
                      t.priority === "high"
                        ? "tag-burgundy"
                        : t.priority === "medium"
                        ? "tag-gilt"
                        : ""
                    }`}
                  >
                    {t.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  href,
  tone,
}: {
  label: string;
  value: number;
  href: string;
  tone?: "rouge";
}) {
  return (
    <Link href={href} className="grid-card block">
      <p className="editorial-heading mb-3">{label}</p>
      <p
        className={`display-serif text-5xl ${
          tone === "rouge" ? "text-rouge" : "text-pearl"
        } leading-none`}
      >
        {value}
      </p>
    </Link>
  );
}

function AddTitleInput({ onAdd }: { onAdd: (v: string) => void }) {
  return (
    <form
      className="flex gap-2 mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const v = String(data.get("v") || "").trim();
        if (v) {
          onAdd(v);
          (e.currentTarget as HTMLFormElement).reset();
        }
      }}
    >
      <input name="v" className="input" placeholder="Add another title idea…" />
      <button className="btn btn-primary">Add</button>
    </form>
  );
}

function AddActionInput({ onAdd }: { onAdd: (v: string) => void }) {
  return (
    <form
      className="flex gap-2 mt-4"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const v = String(data.get("v") || "").trim();
        if (v) {
          onAdd(v);
          (e.currentTarget as HTMLFormElement).reset();
        }
      }}
    >
      <input name="v" className="input" placeholder="Add a next action…" />
      <button className="btn btn-primary">Add</button>
    </form>
  );
}
