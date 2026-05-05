// Export helpers — convert state to Markdown / CSV strings.
import type {
  Piece,
  ProjectTask,
  ReferenceClip,
  ResearchSource,
  ScriptChapter,
  TimelineSegment,
  FilmingTask,
  HookOption,
  ProjectMeta,
} from "./types";
import { formatPrice, formatRuntime } from "./utils";

const csvEscape = (val: unknown): string => {
  if (val === null || val === undefined) return "";
  const s = String(val).replace(/\r?\n/g, " ");
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

export const toCSV = (rows: Record<string, unknown>[]): string => {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  rows.forEach((r) => {
    lines.push(headers.map((h) => csvEscape(r[h])).join(","));
  });
  return lines.join("\n");
};

export const scriptToMarkdown = (
  chapters: ScriptChapter[],
  hooks: HookOption[],
  meta: ProjectMeta
): string => {
  const ordered = [...chapters].sort((a, b) => a.order - b.order);
  const selectedHook = hooks.find((h) => h.selected)?.text ?? "(no hook selected)";
  const lines: string[] = [];
  lines.push(`# ${meta.selectedTitle || "Vivienne Westwood Video Essay"}`);
  lines.push("");
  lines.push(`**Selected hook:** ${selectedHook}`);
  lines.push("");
  lines.push(`**Cold open idea:** ${meta.coldOpenIdea}`);
  lines.push("");
  lines.push("---");
  lines.push("");
  ordered.forEach((c) => {
    lines.push(`## ${c.order}. ${c.title}`);
    lines.push(`*Estimated runtime: ${formatRuntime(c.estimatedRuntimeSeconds)} — Status: ${c.status}*`);
    lines.push("");
    if (c.purpose) lines.push(`**Purpose:** ${c.purpose}`);
    lines.push("");
    if (c.scriptDraft) {
      lines.push(c.scriptDraft);
      lines.push("");
    }
    if (c.talkingHeadNotes) lines.push(`> Talking-head notes: ${c.talkingHeadNotes}`);
    if (c.voiceoverNotes) lines.push(`> Voiceover notes: ${c.voiceoverNotes}`);
    if (c.visualNotes) lines.push(`> Visual notes: ${c.visualNotes}`);
    if (c.bRollNeeded) lines.push(`> B-roll: ${c.bRollNeeded}`);
    if (c.referenceClipsNeeded) lines.push(`> Reference clips: ${c.referenceClipsNeeded}`);
    lines.push("");
  });
  return lines.join("\n");
};

export const piecesToMarkdown = (pieces: Piece[]): string => {
  const ordered = [...pieces].sort((a, b) => a.purchaseOrder - b.purchaseOrder);
  const lines: string[] = ["# Collection notes", ""];
  ordered.forEach((p) => {
    lines.push(`## ${p.purchaseOrder}. ${p.name}`);
    lines.push(
      `*${p.category} · purchased ${p.purchaseDate} · paid ${formatPrice(p.pricePaid)} (retail ${formatPrice(p.retailPrice)}) · from ${p.boughtFrom}*`
    );
    lines.push("");
    if (p.personalStory) lines.push(`**Personal story:** ${p.personalStory}\n`);
    if (p.historicalConnection)
      lines.push(`**Historical / design connection:** ${p.historicalConnection}\n`);
    if (p.nanaConnection) lines.push(`**NANA connection:** ${p.nanaConnection}\n`);
    if (p.runwayReferences) lines.push(`**Runway/editorial:** ${p.runwayReferences}\n`);
    if (p.stylingNotes) lines.push(`**Styling:** ${p.stylingNotes}\n`);
    if (p.fitNotes) lines.push(`**Fit & comfort:** ${p.fitNotes}\n`);
    lines.push(
      `**Verdict:** sentimental ${p.sentimentalValue}/10, quality ${p.qualityRating}/10, regret ${p.regretLevel}, recommend ${p.wouldRecommend}.`
    );
    if (p.viewerTakeaway) lines.push(`**Viewer takeaway:** ${p.viewerTakeaway}`);
    lines.push("");
  });
  return lines.join("\n");
};

export const sourcesToMarkdown = (sources: ResearchSource[]): string => {
  const lines: string[] = ["# Research bibliography", ""];
  sources.forEach((s, i) => {
    lines.push(`### ${i + 1}. ${s.title}`);
    lines.push(`- Type: ${s.type}`);
    if (s.author) lines.push(`- Author: ${s.author}`);
    if (s.url) lines.push(`- URL: ${s.url}`);
    if (s.dateAccessed) lines.push(`- Accessed: ${s.dateAccessed}`);
    lines.push(`- Reliability: ${s.reliabilityRating}/5`);
    if (s.citationNeeded) lines.push(`- ⚠ Citation needed`);
    if (s.needsVerification) lines.push(`- ⚠ Needs verification`);
    if (s.keyFacts) lines.push(`- Key facts: ${s.keyFacts}`);
    if (s.quote) lines.push(`- Quote: ${s.quote}`);
    if (s.notes) lines.push(`- Notes: ${s.notes}`);
    if (s.permissionsNotes) lines.push(`- Permissions: ${s.permissionsNotes}`);
    lines.push("");
  });
  return lines.join("\n");
};

export const sourcesToCSV = (sources: ResearchSource[]): string =>
  toCSV(
    sources.map((s) => ({
      title: s.title,
      type: s.type,
      author: s.author,
      url: s.url,
      dateAccessed: s.dateAccessed,
      reliability: s.reliabilityRating,
      citationNeeded: s.citationNeeded,
      needsVerification: s.needsVerification,
      keyFacts: s.keyFacts,
      quote: s.quote,
      notes: s.notes,
      permissionsNotes: s.permissionsNotes,
    }))
  );

export const filmingTasksToCSV = (tasks: FilmingTask[]): string =>
  toCSV(
    tasks.map((t) => ({
      name: t.name,
      category: t.category,
      priority: t.priority,
      estimatedMinutes: t.estimatedMinutes,
      location: t.location,
      status: t.status,
      notes: t.notes,
    }))
  );

export const filmingTasksToMarkdown = (tasks: FilmingTask[]): string => {
  const lines: string[] = ["# Shot list", ""];
  const grouped = new Map<string, FilmingTask[]>();
  tasks.forEach((t) => {
    const cat = t.category || "Other";
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(t);
  });
  grouped.forEach((items, cat) => {
    lines.push(`## ${cat}`);
    items.forEach((t) => {
      const priorityMark =
        t.priority === "high" ? "🔴" : t.priority === "medium" ? "🟡" : "⚪";
      lines.push(`- [ ] ${priorityMark} **${t.name}** (${t.estimatedMinutes}m, ${t.location || "—"})`);
      if (t.notes) lines.push(`  - ${t.notes}`);
    });
    lines.push("");
  });
  return lines.join("\n");
};

export const timelineToMarkdown = (segments: TimelineSegment[]): string => {
  const ordered = [...segments].sort((a, b) => a.order - b.order);
  const lines: string[] = ["# Editing timeline", ""];
  ordered.forEach((s) => {
    lines.push(
      `## ${s.order}. ${s.segmentName} (${formatRuntime(s.estimatedStart)} – ${formatRuntime(s.estimatedEnd)})`
    );
    if (s.footageNeeded) lines.push(`- Footage: ${s.footageNeeded}`);
    if (s.voiceoverNeeded) lines.push(`- V/O: ${s.voiceoverNeeded}`);
    if (s.referenceClipsNeeded) lines.push(`- Reference clips: ${s.referenceClipsNeeded}`);
    if (s.textOverlays) lines.push(`- Text overlays: ${s.textOverlays}`);
    if (s.musicMood) lines.push(`- Music/mood: ${s.musicMood}`);
    lines.push(`- Status: ${s.editingStatus}`);
    if (s.notes) lines.push(`- Notes: ${s.notes}`);
    lines.push("");
  });
  return lines.join("\n");
};

export const tasksToCSV = (tasks: ProjectTask[]): string =>
  toCSV(
    tasks.map((t) => ({
      title: t.title,
      category: t.category,
      priority: t.priority,
      dueDate: t.dueDate,
      estimatedMinutes: t.estimatedMinutes,
      status: t.status,
      notes: t.notes,
    }))
  );

export const tasksToMarkdown = (tasks: ProjectTask[]): string => {
  const lines: string[] = ["# Task list", ""];
  const cats = Array.from(new Set(tasks.map((t) => t.category)));
  cats.forEach((cat) => {
    lines.push(`## ${cat}`);
    tasks
      .filter((t) => t.category === cat)
      .forEach((t) => {
        const box = t.status === "done" ? "x" : " ";
        lines.push(`- [${box}] **${t.title}** — ${t.priority}, due ${t.dueDate || "—"}`);
        if (t.notes) lines.push(`  - ${t.notes}`);
      });
    lines.push("");
  });
  return lines.join("\n");
};

export const referencesToMarkdown = (refs: ReferenceClip[]): string => {
  const lines: string[] = ["# Reference clip log", ""];
  refs.forEach((r) => {
    lines.push(`### ${r.title}`);
    lines.push(`- Type: ${r.type} · risk: ${r.riskLevel} · status: ${r.status}`);
    if (r.ownerPlatform) lines.push(`- Owner/platform: ${r.ownerPlatform}`);
    if (r.intendedSection) lines.push(`- Section: ${r.intendedSection}`);
    if (r.appearsForSeconds)
      lines.push(`- Appears for ~${r.appearsForSeconds}s`);
    if (r.purposeOfUse) lines.push(`- Purpose: ${r.purposeOfUse}`);
    if (r.myCommentary) lines.push(`- My commentary: ${r.myCommentary}`);
    if (r.alternative) lines.push(`- Alternative: ${r.alternative}`);
    lines.push("");
  });
  return lines.join("\n");
};

export const downloadFile = (
  filename: string,
  contents: string,
  mime = "text/plain"
) => {
  if (typeof window === "undefined") return;
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
