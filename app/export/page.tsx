"use client";

import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Hydrated } from "@/components/Hydrated";
import {
  scriptToMarkdown,
  piecesToMarkdown,
  sourcesToMarkdown,
  sourcesToCSV,
  filmingTasksToCSV,
  filmingTasksToMarkdown,
  timelineToMarkdown,
  tasksToMarkdown,
  tasksToCSV,
  referencesToMarkdown,
  downloadFile,
} from "@/lib/export";

export default function ExportPage() {
  return (
    <Hydrated>
      <ExportTools />
    </Hydrated>
  );
}

function ExportTools() {
  const pieces = useStore((s) => s.pieces);
  const chapters = useStore((s) => s.chapters);
  const hooks = useStore((s) => s.hooks);
  const meta = useStore((s) => s.meta);
  const sources = useStore((s) => s.sources);
  const references = useStore((s) => s.references);
  const filmingTasks = useStore((s) => s.filmingTasks);
  const timeline = useStore((s) => s.timeline);
  const tasks = useStore((s) => s.tasks);

  const exports: {
    title: string;
    description: string;
    files: { label: string; file: string; data: string; mime: string }[];
  }[] = [
    {
      title: "Full script",
      description:
        "All chapters in order with hook, cold open, status, runtime, and notes — formatted as Markdown ready for Notion, Drive, or print.",
      files: [
        {
          label: "script.md",
          file: "westwood-script.md",
          data: scriptToMarkdown(chapters, hooks, meta),
          mime: "text/markdown",
        },
      ],
    },
    {
      title: "Piece notes",
      description:
        "Every piece's story, history, fit, and verdict — exported as a Markdown document.",
      files: [
        {
          label: "pieces.md",
          file: "westwood-pieces.md",
          data: piecesToMarkdown(pieces),
          mime: "text/markdown",
        },
      ],
    },
    {
      title: "Research bibliography",
      description:
        "Every source you've logged, with quotes, key facts, citation flags, and permission notes.",
      files: [
        {
          label: "sources.md",
          file: "westwood-sources.md",
          data: sourcesToMarkdown(sources),
          mime: "text/markdown",
        },
        {
          label: "sources.csv",
          file: "westwood-sources.csv",
          data: sourcesToCSV(sources),
          mime: "text/csv",
        },
      ],
    },
    {
      title: "Reference clip log",
      description:
        "Reference media, your commentary, risk levels, and alternatives for the legal/safety pass.",
      files: [
        {
          label: "references.md",
          file: "westwood-references.md",
          data: referencesToMarkdown(references),
          mime: "text/markdown",
        },
      ],
    },
    {
      title: "Shot list",
      description:
        "Filming and B-roll tasks grouped by category for the camera day.",
      files: [
        {
          label: "shotlist.md",
          file: "westwood-shotlist.md",
          data: filmingTasksToMarkdown(filmingTasks),
          mime: "text/markdown",
        },
        {
          label: "shotlist.csv",
          file: "westwood-shotlist.csv",
          data: filmingTasksToCSV(filmingTasks),
          mime: "text/csv",
        },
      ],
    },
    {
      title: "Editing timeline",
      description:
        "Sequence-board export for editing software prep — segments, footage, voiceover, music mood.",
      files: [
        {
          label: "timeline.md",
          file: "westwood-timeline.md",
          data: timelineToMarkdown(timeline),
          mime: "text/markdown",
        },
      ],
    },
    {
      title: "Task list",
      description:
        "Every project task in one document for quick review or printing.",
      files: [
        {
          label: "tasks.md",
          file: "westwood-tasks.md",
          data: tasksToMarkdown(tasks),
          mime: "text/markdown",
        },
        {
          label: "tasks.csv",
          file: "westwood-tasks.csv",
          data: tasksToCSV(tasks),
          mime: "text/csv",
        },
      ],
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="XII — Export"
        title="Take it with you"
        description="Pull your script, sources, shot list, and timeline out of the app. Markdown for editors and writing tools, CSV for spreadsheets."
      />

      <div className="space-y-5">
        {exports.map((g) => (
          <div key={g.title} className="panel panel-pad">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="display-serif text-2xl text-pearl">{g.title}</p>
                <p className="text-sm text-ash leading-relaxed mt-1 max-w-2xl">
                  {g.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 justify-end">
                {g.files.map((f) => (
                  <button
                    key={f.label}
                    className="btn btn-primary"
                    onClick={() => downloadFile(f.file, f.data, f.mime)}
                  >
                    Download {f.label}
                  </button>
                ))}
              </div>
            </div>
            <details className="text-sm">
              <summary className="text-ash cursor-pointer hover:text-pearl">
                Preview
              </summary>
              <pre className="mt-3 text-[12px] leading-relaxed text-pearl/80 bg-ink/60 border border-graphite/60 p-4 rounded-sm overflow-x-auto whitespace-pre-wrap font-mono max-h-72 overflow-y-auto">
                {g.files[0].data || "(empty)"}
              </pre>
            </details>
          </div>
        ))}
      </div>
    </>
  );
}
