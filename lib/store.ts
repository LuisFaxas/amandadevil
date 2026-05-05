"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  HookOption,
  ID,
  Piece,
  ProjectMeta,
  ProjectTask,
  ReferenceClip,
  ResearchSource,
  ScriptChapter,
  TimelineSegment,
  FilmingTask,
  WishlistItem,
} from "./types";
import {
  seedChapters,
  seedFilmingTasks,
  seedHooks,
  seedMeta,
  seedPieces,
  seedReferences,
  seedSources,
  seedTasks,
  seedTimeline,
  seedWishlist,
} from "./seed";

const uid = (): ID =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

interface State {
  pieces: Piece[];
  chapters: ScriptChapter[];
  hooks: HookOption[];
  sources: ResearchSource[];
  references: ReferenceClip[];
  filmingTasks: FilmingTask[];
  timeline: TimelineSegment[];
  wishlist: WishlistItem[];
  tasks: ProjectTask[];
  meta: ProjectMeta;

  // Pieces
  addPiece: (piece: Omit<Piece, "id">) => ID;
  updatePiece: (id: ID, patch: Partial<Piece>) => void;
  deletePiece: (id: ID) => void;
  reorderPieces: (ids: ID[]) => void;

  // Chapters
  addChapter: (chapter: Omit<ScriptChapter, "id">) => ID;
  updateChapter: (id: ID, patch: Partial<ScriptChapter>) => void;
  deleteChapter: (id: ID) => void;
  reorderChapters: (ids: ID[]) => void;

  // Hooks
  addHook: (text: string) => void;
  updateHook: (id: ID, patch: Partial<HookOption>) => void;
  deleteHook: (id: ID) => void;
  selectHook: (id: ID) => void;

  // Sources
  addSource: (source: Omit<ResearchSource, "id">) => ID;
  updateSource: (id: ID, patch: Partial<ResearchSource>) => void;
  deleteSource: (id: ID) => void;

  // References
  addReference: (clip: Omit<ReferenceClip, "id">) => ID;
  updateReference: (id: ID, patch: Partial<ReferenceClip>) => void;
  deleteReference: (id: ID) => void;

  // Filming tasks
  addFilmingTask: (task: Omit<FilmingTask, "id">) => ID;
  updateFilmingTask: (id: ID, patch: Partial<FilmingTask>) => void;
  deleteFilmingTask: (id: ID) => void;

  // Timeline
  addTimelineSegment: (segment: Omit<TimelineSegment, "id">) => ID;
  updateTimelineSegment: (id: ID, patch: Partial<TimelineSegment>) => void;
  deleteTimelineSegment: (id: ID) => void;
  reorderTimeline: (ids: ID[]) => void;

  // Wishlist
  addWishlistItem: (item: Omit<WishlistItem, "id">) => ID;
  updateWishlistItem: (id: ID, patch: Partial<WishlistItem>) => void;
  deleteWishlistItem: (id: ID) => void;

  // Tasks
  addTask: (task: Omit<ProjectTask, "id">) => ID;
  updateTask: (id: ID, patch: Partial<ProjectTask>) => void;
  deleteTask: (id: ID) => void;

  // Meta
  updateMeta: (patch: Partial<ProjectMeta>) => void;

  // Bulk
  resetToSeed: () => void;
  clearAll: () => void;
}

const initial = {
  pieces: seedPieces,
  chapters: seedChapters,
  hooks: seedHooks,
  sources: seedSources,
  references: seedReferences,
  filmingTasks: seedFilmingTasks,
  timeline: seedTimeline,
  wishlist: seedWishlist,
  tasks: seedTasks,
  meta: seedMeta,
};

const empty = {
  pieces: [] as Piece[],
  chapters: [] as ScriptChapter[],
  hooks: [] as HookOption[],
  sources: [] as ResearchSource[],
  references: [] as ReferenceClip[],
  filmingTasks: [] as FilmingTask[],
  timeline: [] as TimelineSegment[],
  wishlist: [] as WishlistItem[],
  tasks: [] as ProjectTask[],
  meta: { videoTitleIdeas: [], selectedTitle: "", coldOpenIdea: "", nextActions: [] } as ProjectMeta,
};

const reorderArray = <T extends { id: ID }>(items: T[], ids: ID[]): T[] => {
  const map = new Map(items.map((i) => [i.id, i]));
  const reordered: T[] = [];
  ids.forEach((id) => {
    const it = map.get(id);
    if (it) {
      reordered.push(it);
      map.delete(id);
    }
  });
  // append any missing
  return [...reordered, ...Array.from(map.values())];
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,

      addPiece: (p) => {
        const id = uid();
        set((s) => ({ pieces: [...s.pieces, { ...p, id }] }));
        return id;
      },
      updatePiece: (id, patch) =>
        set((s) => ({
          pieces: s.pieces.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      deletePiece: (id) =>
        set((s) => ({ pieces: s.pieces.filter((p) => p.id !== id) })),
      reorderPieces: (ids) =>
        set((s) => ({ pieces: reorderArray(s.pieces, ids) })),

      addChapter: (c) => {
        const id = uid();
        set((s) => ({ chapters: [...s.chapters, { ...c, id }] }));
        return id;
      },
      updateChapter: (id, patch) =>
        set((s) => ({
          chapters: s.chapters.map((c) =>
            c.id === id ? { ...c, ...patch } : c
          ),
        })),
      deleteChapter: (id) =>
        set((s) => ({ chapters: s.chapters.filter((c) => c.id !== id) })),
      reorderChapters: (ids) =>
        set((s) => {
          const reordered = reorderArray(s.chapters, ids);
          return {
            chapters: reordered.map((c, i) => ({ ...c, order: i + 1 })),
          };
        }),

      addHook: (text) =>
        set((s) => ({
          hooks: [...s.hooks, { id: uid(), text, selected: false }],
        })),
      updateHook: (id, patch) =>
        set((s) => ({
          hooks: s.hooks.map((h) => (h.id === id ? { ...h, ...patch } : h)),
        })),
      deleteHook: (id) =>
        set((s) => ({ hooks: s.hooks.filter((h) => h.id !== id) })),
      selectHook: (id) =>
        set((s) => ({
          hooks: s.hooks.map((h) => ({ ...h, selected: h.id === id })),
        })),

      addSource: (src) => {
        const id = uid();
        set((s) => ({ sources: [...s.sources, { ...src, id }] }));
        return id;
      },
      updateSource: (id, patch) =>
        set((s) => ({
          sources: s.sources.map((src) =>
            src.id === id ? { ...src, ...patch } : src
          ),
        })),
      deleteSource: (id) =>
        set((s) => ({ sources: s.sources.filter((src) => src.id !== id) })),

      addReference: (clip) => {
        const id = uid();
        set((s) => ({ references: [...s.references, { ...clip, id }] }));
        return id;
      },
      updateReference: (id, patch) =>
        set((s) => ({
          references: s.references.map((r) =>
            r.id === id ? { ...r, ...patch } : r
          ),
        })),
      deleteReference: (id) =>
        set((s) => ({ references: s.references.filter((r) => r.id !== id) })),

      addFilmingTask: (t) => {
        const id = uid();
        set((s) => ({ filmingTasks: [...s.filmingTasks, { ...t, id }] }));
        return id;
      },
      updateFilmingTask: (id, patch) =>
        set((s) => ({
          filmingTasks: s.filmingTasks.map((t) =>
            t.id === id ? { ...t, ...patch } : t
          ),
        })),
      deleteFilmingTask: (id) =>
        set((s) => ({
          filmingTasks: s.filmingTasks.filter((t) => t.id !== id),
        })),

      addTimelineSegment: (seg) => {
        const id = uid();
        set((s) => ({ timeline: [...s.timeline, { ...seg, id }] }));
        return id;
      },
      updateTimelineSegment: (id, patch) =>
        set((s) => ({
          timeline: s.timeline.map((t) =>
            t.id === id ? { ...t, ...patch } : t
          ),
        })),
      deleteTimelineSegment: (id) =>
        set((s) => ({ timeline: s.timeline.filter((t) => t.id !== id) })),
      reorderTimeline: (ids) =>
        set((s) => {
          const reordered = reorderArray(s.timeline, ids);
          return {
            timeline: reordered.map((t, i) => ({ ...t, order: i + 1 })),
          };
        }),

      addWishlistItem: (w) => {
        const id = uid();
        set((s) => ({ wishlist: [...s.wishlist, { ...w, id }] }));
        return id;
      },
      updateWishlistItem: (id, patch) =>
        set((s) => ({
          wishlist: s.wishlist.map((w) =>
            w.id === id ? { ...w, ...patch } : w
          ),
        })),
      deleteWishlistItem: (id) =>
        set((s) => ({ wishlist: s.wishlist.filter((w) => w.id !== id) })),

      addTask: (t) => {
        const id = uid();
        set((s) => ({ tasks: [...s.tasks, { ...t, id }] }));
        return id;
      },
      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      updateMeta: (patch) =>
        set((s) => ({ meta: { ...s.meta, ...patch } })),

      resetToSeed: () => set(() => ({ ...initial })),
      clearAll: () => set(() => ({ ...empty })),
    }),
    {
      name: "westwood-archive-studio",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Helper for components that need to wait for hydration before reading state
// (Zustand persist hydrates on the client only; SSR shows initial state).
export const useHasHydrated = () => {
  if (typeof window === "undefined") return false;
  return useStore.persist.hasHydrated();
};
