# Chess Drill Studio

Interactive chess training web application built with Next.js App Router, strict TypeScript, Tailwind CSS, and `chess.js`. Practice board coordinates, 20 core openings, and 8 fundamental endgame positions with local browser persistence.

## Features

- **Training Hub (`/`)**: Overview of overall accuracy, mastered opening and endgame counts, best coordinate streak, recommended next drills, and recent session history.
- **Interactive Practice Board (`/board`)**: Full FIDE legal move validation (castling, en passant, pawn promotion dialog, check, checkmate, and draw detection), click-to-move and drag-and-drop, move history stepping (`|<`, `<`, `>`, `>|`), perspective flip, and FEN copy/load validation.
- **Board Coordinate & Vision Drill (`/drills/coordinates`)**: Three vision modes with `30s`, `60s`, or `Untimed` sessions, White/Black/Random perspectives, and a blindfold rank/file label toggle:
  - **Find Square**: Click the prompted algebraic square on the board.
  - **Square Color**: Mental blindfold Light vs. Dark recall (`L` / `D` keyboard shortcuts) with parity feedback on misses.
  - **Name Square**: Reverse mode that highlights a square on the board and accepts either 4 plausible multiple-choice options or validated 2-character keyboard input (`a1`-`h8`).
- **Opening Repertoire Trainer (`/drills/openings`)**: 20 core openings (10 White, 10 Black) with automatic opponent replies, hints, coaching notes, and off-line mistake alerts.
- **Endgame Fundamentals Drill (`/drills/endgames`)**: 8 practice positions covering basic checkmates (Two Rooks, K+Q vs. K, K+R vs. K), pawn endgames (Direct Opposition, Key Squares), and classical rook/queen endgames (Lucena Bridge, Philidor Defense, Queen vs. 7th-Rank Pawn).
- **Progress & Session Summary (`/progress`)**: Mastery checklists for all openings and endgames, recent session history (last 20 runs), and a local progress reset option.
- **Original Muslim-Friendly Chess Pieces**: Custom `64x64` vector SVG piece set authored specifically for this repository in `src/features/chess-board/components/ChessPieceIcon.tsx`. The King uses a crescent moon and star finial, the Bishop uses an architectural pointed dome motif, and no cross symbols or third-party piece paths are used.
- **Customizable Board Colors**: Six selectable themes (`Walnut`, `Emerald`, `Green`, `Ocean`, `Sand`, `Slate`) accessible from the header bar, mobile menu, and Practice Board controls.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript (strict mode)
- **Styling & UI**: Tailwind CSS v4 + Radix UI primitives (`src/components/ui/`) + `lucide-react`
- **State & Validation**: TanStack Query v5, Zustand v5, Zod v4
- **Chess Engine**: `chess.js` wrapped behind `src/features/chess-board/services/chess-engine.ts`
- **Testing & Quality**: Vitest, React Testing Library, MSW, Playwright, ESLint, `dependency-cruiser`

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install and Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Serve production build locally |
| `npm run typecheck` | Run TypeScript strict type check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across `src` and `e2e` |
| `npm run lint:deps` | Enforce architecture boundaries via `.dependency-cruiser.cjs` |
| `npm run test` | Run all Vitest unit and integration tests |
| `npm run test:unit` | Run unit tests in `src/tests/unit` |
| `npm run test:integration` | Run RTL integration tests in `src/tests/integration` |
| `npm run test:e2e` | Run Playwright E2E suite on Desktop Chrome and Pixel 7 |
| `npm run test:e2e:smoke` | Run `@smoke`-tagged Playwright tests |

Note: Playwright E2E runs against `next start`, so run `npm run build` before `npm run test:e2e`.

## Project Structure

```text
src/
  app/                      # Next.js App Router routes, layout, and error boundaries
  components/
    layout/                 # App shell, providers, board theme picker, error boundaries
    ui/                     # Domain-agnostic Radix + Tailwind UI primitives
  features/
    chess-board/            # Wrapped chess.js adapter, original SVG pieces, interactive board
    coordinate-drill/       # Find Square, Square Color, and Name Square vision drills
    opening-trainer/        # 20-opening dataset and guided repertoire engine
    endgame-trainer/        # 8 endgame positions and defender/technique engine
    progress/               # Zod-validated localStorage persistence and summary views
  hooks/                    # Shared UI state store (board theme, banner, mobile nav)
  lib/                      # Board theme catalog/storage, localStorage helper, query client
  tests/                    # Vitest unit, integration, and shared fixtures/factories
e2e/                        # Playwright fixtures, factories, and E2E specs
docs/                       # ADRs, architecture rules, frontend guidelines, workflows
specs/                      # Canonical feature/UI/acceptance specs and change bundles
```

## Browser Storage

This application runs completely client-side with no user accounts or backend server in v1 (see `docs/adr/0005-use-client-side-chess-engine-and-local-progress-storage.md`):

- `chess-trainer:progress:v1`: Training progress, streaks, mastery records, and recent sessions validated by Zod (`src/features/progress/schemas/progress-schema.ts`).
- `chess-trainer:board-theme:v1`: Selected board color theme validated by Zod (`src/lib/board-theme-catalog.ts`).

If stored data is malformed or browser storage is unavailable, the app recovers to clean defaults without crashing.

## Governance and Specs

Contributors and AI agents follow the repository governance hierarchy:

1. `CONSTITUTION.md` (repo-wide principles)
2. `docs/adr/` (accepted architectural decision records)
3. `docs/architecture/` and `docs/shared/` (module boundaries, dependency rules, error handling, writing style)
4. `docs/frontend/` (Next.js App Router, naming, and testing standards)
5. `specs/` (source-of-truth feature, UI, and acceptance specs plus `specs/changes/` bundles)
6. `docs/workflow/` and `AGENTS.md` (spec-driven development workflow)
