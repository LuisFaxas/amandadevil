import type { Piece, ScriptChapter, ProjectTask } from "./types";

export const cn = (...classes: (string | false | undefined | null)[]): string =>
  classes.filter(Boolean).join(" ");

export const formatRuntime = (seconds: number): string => {
  if (!seconds && seconds !== 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const formatPrice = (n: number | null): string => {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
};

// Production status -> percent complete (0..1)
export const statusToPercent = (status: string): number => {
  switch (status) {
    case "not started":
      return 0;
    case "drafting":
      return 0.4;
    case "needs research":
      return 0.3;
    case "ready to record":
      return 0.6;
    case "recorded":
      return 0.8;
    case "edited":
      return 1;
    case "rough cut":
      return 0.4;
    case "fine cut":
      return 0.7;
    case "polish":
      return 0.9;
    case "done":
      return 1;
    case "todo":
      return 0;
    case "in progress":
      return 0.5;
    default:
      return 0;
  }
};

export const avg = (nums: number[]): number =>
  nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

export const pct = (v: number): string => `${Math.round(v * 100)}%`;

// Compute aggregate completion percentages across the project.
export const computeCompletion = (
  pieces: Piece[],
  chapters: ScriptChapter[],
  tasks: ProjectTask[]
) => {
  const scriptPercent = avg(
    chapters.map((c) => {
      // Count drafted-text contribution as 0.5, status as the rest.
      const drafted = c.scriptDraft.trim().length > 30 ? 1 : 0;
      return Math.max(statusToPercent(c.status), drafted * 0.5);
    })
  );

  const filmingPercent = avg(
    pieces.map((p) => {
      const filmed = p.filmedFootage.trim().length > 0 ? 1 : 0;
      return filmed;
    })
  );

  const voPercent = avg(pieces.map((p) => statusToPercent(p.voiceoverStatus)));
  const editingPercent = avg(pieces.map((p) => statusToPercent(p.editingStatus)));

  const researchTasksDone = tasks.filter(
    (t) => t.category === "research" && t.status === "done"
  ).length;
  const researchTasksTotal = tasks.filter((t) => t.category === "research").length;
  const researchPercent = researchTasksTotal
    ? researchTasksDone / researchTasksTotal
    : chapters.filter((c) => c.status !== "needs research").length /
      Math.max(chapters.length, 1);

  const overall = avg([
    scriptPercent,
    filmingPercent,
    voPercent,
    editingPercent,
    researchPercent,
  ]);

  return {
    overall,
    script: scriptPercent,
    research: researchPercent,
    filming: filmingPercent,
    voiceover: voPercent,
    editing: editingPercent,
  };
};
