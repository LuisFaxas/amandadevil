# Westwood Archive Studio

A local-first planning dashboard for a Vivienne Westwood collection try-on
meets fashion-archive video essay. Built for one specific YouTube project, but
adaptable to any "collection-as-essay" video where research, storytelling,
filming, voiceover, editing, and viewer-value tracking all need to live in one
place.

The app feels like a fashion-archive notebook crossed with a YouTube production
planner. Editorial typography, dark luxury palette, no fluff.

## What it includes

- **Dashboard** — overall completion, per-stage progress, hook & cold-open
  ideas, working title and title alternates, next best actions, upcoming tasks.
- **Collection Inventory** — every piece in purchase order with full fields
  (story, history, fit, ratings, regret, recommendations, production state).
  Grid + table views, category and status filters, and curated views for *most
  recommended*, *regrets*, *needs footage*, *needs research*.
- **Script Builder** — eleven default chapters (cold open through conclusion),
  each with draft, talking-head/voiceover/visual notes, B-roll, references,
  estimated runtime, status, plus a **Hook Generator** with the four seed
  hooks pre-loaded.
- **Piece Segment Builder** — repeatable per-piece template with the full
  archive of questions (why, history, fit, styling, verdict) and a link to a
  script chapter.
- **Research Library** — sources with type, URL, author, key facts, quotes,
  reliability, citation/verification flags, fair-use notes, plus filters by
  piece, chapter, source type.
- **Reference Clip & Copyright Tracker** — log only. The app does not download
  or store copyrighted media. You record source URL, owner/platform, intent,
  your commentary, risk level, and alternative.
- **Filming & B-Roll Checklist** — pre-grouped categories (talking-head,
  detail shots, fabric close-ups, broken pieces, mirror shots, thumbnails,
  short-form, etc.) with priority, duration, location, and status.
- **Editing Timeline** — segment list + visual sequence board with start/end
  seconds, footage and voiceover needed, reference clips, text overlays,
  music mood, and editing status.
- **Recommendation Matrix** — distilled viewer-value page per piece (best for,
  not good for, full-price vs. secondhand, takeaway).
- **Wishlist** — future pieces with target price, source preference, design
  reasoning, "avoid impulse" flag. Seeded with corset and heels.
- **Task Manager** — categorized tasks (script / research / filming /
  voiceover / editing / thumbnail / upload / social promo) with views for
  *today*, *this week*, *overdue*, *high priority*, *needs recording*,
  *needs editing*.
- **Export Tools** — Markdown and CSV downloads for script, piece notes,
  bibliography, reference clip log, shot list, editing timeline, and tasks.

Everything is **editable, persistent, and reorderable**. Data lives in the
browser's `localStorage` under the key `westwood-archive-studio` — no login,
no server, no paid APIs.

## Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://github.com/pmndrs/zustand) with `persist` middleware
- Custom editorial design system (see `app/globals.css` and `tailwind.config.ts`)

No external database. No paid APIs. The only network call at runtime is to
Google Fonts for the editorial typography (you can self-host the fonts if you
want full offline).

## Use it from your browser (no install)

The repo ships with a GitHub Actions workflow that builds the app as a fully
static site and publishes it to GitHub Pages on every push.

**One-time setup (takes ~10 seconds in your browser):**

1. Open the repo's **Settings → Pages** on GitHub.
2. Under **Source**, choose **GitHub Actions**.
3. Save. The first deploy starts automatically; watch it in the **Actions**
   tab. When it's green, your live site is at:

   **`https://luisfaxas.github.io/amandadevil/`**

That URL works on iPad, phone, anything — no install required. State is
persisted to your browser's `localStorage`, so each device keeps its own
copy of the project.

## Run it locally (optional)

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Open the app
# → http://localhost:3000
```

That's it. The dashboard loads with sample data on first visit — including
two real pieces from the project brief (the small Orb pendant and the Hachi
necklace), the eleven script chapters, four hooks, two seeded sources, two
reference clips, sample filming tasks, a starter editing timeline, the corset
and heel wishlist items, and a project task list.

### Other commands

```bash
npm run build       # production build
npm run start       # run production build
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
```

## Where things live

```
app/
  layout.tsx              # global layout + sidebar
  globals.css             # editorial design system
  page.tsx                # Dashboard
  collection/             # Collection Inventory (grid/table/filters)
  script/                 # Script Builder + Hook Generator
  segments/               # Piece Segment Builder
  research/               # Research Library
  references/             # Reference Clip & Copyright Tracker
  filming/                # Filming & B-Roll Checklist
  editing/                # Editing Timeline + Sequence Board
  recommendations/        # Recommendation Matrix
  wishlist/               # Wishlist
  tasks/                  # Task Manager
  export/                 # Export Tools

components/
  Sidebar.tsx             # main navigation
  PageHeader.tsx          # editorial page header
  ProgressBar.tsx         # gilt/burgundy/pearl bar
  Modal.tsx               # full-page editor modal
  Field.tsx               # form primitives (TextInput, Textarea, Select, RatingSlider, Checkbox)
  Hydrated.tsx            # client-only wrapper to avoid hydration flicker
  PieceForm.tsx           # full piece edit form (used in Collection)

lib/
  types.ts                # all domain types
  store.ts                # Zustand store + persist middleware
  seed.ts                 # sample/seed data
  utils.ts                # cn(), formatters, completion calculator
  export.ts               # Markdown/CSV serializers + downloadFile()
```

## Data persistence

State is stored in `localStorage` under `westwood-archive-studio`. To wipe it
manually, open devtools → Application → Local Storage → remove that key, or
use the **Clear all** button on the Dashboard (keeps schema but empties data).
**Reset to sample** restores the original seeded project.

## Customizing

- **Color palette** — `tailwind.config.ts` defines the named colors
  (`ink`, `paper`, `pearl`, `gilt`, `burgundy`, `rouge`, etc.). Edit there.
- **Fonts** — `app/globals.css` imports Cormorant Garamond, Inter, and
  JetBrains Mono from Google Fonts. Swap or self-host as needed.
- **Default chapters / hooks / sample pieces** — `lib/seed.ts`. Editing seed
  data only takes effect for new sessions or after **Reset to sample**.
- **Schema** — extend `lib/types.ts` first, then update the corresponding
  store actions in `lib/store.ts` and the form/page that uses the new field.
  Persisted state has `version: 1` set in the store, so bump it and add a
  `migrate` function if you add required fields.

## Assumptions made (since you asked for fewer questions, more building)

- **Storage**: chose `localStorage` over SQLite because the brief said either
  works and localStorage keeps the app truly zero-config and serverless. If
  you ever outgrow it, the store boundary in `lib/store.ts` is the only
  surface to swap.
- **Auth**: none, per brief.
- **Image uploads**: not implemented. Pieces have textual fields for *needed
  footage* and *filmed footage* but no image attachment. Adding it would
  require a real backend or IndexedDB blob storage; the brief said keep it
  simple, so I did.
- **Drag-and-drop reorder**: implemented as up/down arrows for chapters and
  timeline segments. Avoids dragging libraries and works on touch.
- **Copyright/reference tracker**: deliberately does NOT download or fetch
  third-party media. It's a planning log only, with explicit fair-use prompts.

## Acceptance checklist

Mapped from the brief:

- [x] Runs locally (`npm install && npm run dev`)
- [x] Dashboard loads with sample project data
- [x] Add / edit / delete collection pieces with full schema
- [x] Write script sections, reorder them, run hook generator
- [x] Connect each piece to a script chapter (in Piece Form and Segments page)
- [x] Track research sources with citation/verification flags
- [x] Track reference clips with fair-use commentary and risk levels
- [x] Manage filming and editing tasks (Filming + Tasks pages)
- [x] Export script, pieces, sources, references, shot list, timeline, tasks
- [x] Editorial UI with black/pearl/burgundy/gilt palette and serif headers
- [x] README explains install, run, customize

## What I'd build next

Roughly in priority order:

1. **Image attachments per piece** (IndexedDB blob storage) so the inventory
   actually shows what each piece looks like.
2. **Drag-and-drop reorder** for chapters, pieces, and timeline segments —
   the up/down arrow MVP works, but DnD feels better.
3. **Auto-link sources/references to script chapters** — when a chapter has
   no sources yet, surface that in the dashboard's "needs research" view.
4. **Print stylesheet** for the script + shot list, so the camera day kit can
   be paper.
5. **Backup/restore as JSON** — one-click download of the entire app state,
   one-click upload to restore.
6. **Anonymous publishable view** — a read-only `/share/[id]` route that
   exposes the script and recommendation matrix only, for early reviewers.
7. **Optional SQLite mode** — wire the same store interface to a small
   Next.js API + better-sqlite3 if you want multi-device sync later.
