# Technical Design Slice: Responsive Overflow Fixes, Original Muslim-Friendly Chess Pieces, and Persisted Board Color Themes

## Architecture Alignment
- Owning Module / Feature Slice:
  - Shared UI & theme persistence infrastructure: `src/lib/board-theme-catalog.ts`, `src/lib/board-theme-storage.ts`, `src/hooks/useAppUiStore.ts`, `src/components/layout/BoardThemePicker.tsx`, `src/components/layout/AppShell.tsx`, `src/components/layout/AppProviders.tsx`, `src/components/ui/Tabs.tsx`
  - Chess board artwork & board styling: `src/features/chess-board/components/ChessPieceIcon.tsx`, `src/features/chess-board/components/ChessBoard.tsx`, `src/features/chess-board/components/PracticeBoardView.tsx`
  - Responsive layout fixes in feature views: `src/features/opening-trainer/components/OpeningTrainerView.tsx`, `src/features/endgame-trainer/components/EndgameTrainerView.tsx`, `src/features/coordinate-drill/components/CoordinateDrillView.tsx`, `src/features/progress/components/ProgressSummaryView.tsx`, `src/features/progress/components/TrainingHubView.tsx`
- Affected Layers: Frontend (Shared Lib/Hooks/UI Layout, Feature Components, Unit/Integration/E2E Test Suites).
- ADR Compliance:
  - `ADR-0001` (Accepted): Feature-driven frontend boundaries preserved; shared domain-agnostic board theme metadata and UI picker live in shared folders (`src/lib/`, `src/hooks/`, `src/components/layout/`), while chess piece rendering and board views stay inside `src/features/chess-board/`.
  - `ADR-0005` (Accepted): Client-side Zod-validated local storage persistence reuses `src/lib/local-storage.ts` behind a dedicated storage helper (`src/lib/board-theme-storage.ts`), never imported directly by UI components.
  - `ADR-0003` & `ADR-0004`: No secrets or trust-sensitive tokens stored in `localStorage`; only a validated visual board theme enum string is persisted.
- Dependency Direction Check:
  - `src/lib/board-theme-catalog.ts` -> imports `zod` only (pure constants, types, and schema; zero storage or feature imports).
  - `src/lib/board-theme-storage.ts` -> imports `./local-storage` and `./board-theme-catalog` only.
  - `src/hooks/useAppUiStore.ts` -> imports `@/lib/board-theme-catalog` and `@/lib/board-theme-storage`.
  - `src/components/layout/BoardThemePicker.tsx`, `src/components/layout/AppShell.tsx`, `src/components/layout/AppProviders.tsx` -> import `@/lib/board-theme-catalog` and `@/hooks/useAppUiStore` only (zero imports from `src/features/*` or `src/lib/local-storage.ts`).
  - `src/features/chess-board/components/ChessBoard.tsx` -> imports `@/lib/board-theme-catalog` and `@/hooks/useAppUiStore`.
  - Verified against `.dependency-cruiser.cjs` (`no-circular`, `no-cross-feature-internals`, `no-shared-to-features`, `ui-cannot-import-data-layer-directly`).

## Contract Changes
- **API Contract (`specs/api/`):** None (client-side preference and presentation slice).
- **Database Schema (`specs/database/`):** None. Adds versioned browser preference key `chess-trainer:board-theme:v1` validated by `boardThemeSchema` (`z.enum(["walnut", "emerald", "tournament", "ocean", "sandstone", "slate"])`).
- **UI States (`specs/ui/`):**
  - **Container & Overflow Resilience:**
    - `AppShell`: Expands max container width to `max-w-7xl`, keeps desktop navigation single-line (`whitespace-nowrap`), and uses a compact `BoardThemePicker` popover in the header plus inline swatch controls on mobile nav and `/board` so header links never crowd or wrap at `1024px`.
    - `OpeningTrainerView` & `EndgameTrainerView`: Rebalance desktop 3-column grid (`xl:grid-cols-[276px_minmax(0,1fr)]` + `lg:grid-cols-[minmax(0,480px)_minmax(290px,1fr)]`) and apply `min-w-0` + compact metric tile padding (`px-2 py-2.5`) so `Accuracy`, `Mistakes`, `Hints`, and `Moves` never touch or cross tile borders at any width.
    - `PracticeBoardView`: Adds `min-w-0` to grid columns and FEN flex row (`min-w-0 flex-1 truncate`) so long FEN strings truncate cleanly inside the card without pushing the chessboard or Copy button past mobile viewports.
    - `ProgressSummaryView` & `TabsList`: Allows `TabsList` to wrap gracefully (`h-auto flex-wrap`) on narrow screens so all three tabs stay strictly within the viewport width.
    - `CoordinateDrillView` & `TrainingHubView`: Adds `min-w-0` and `flex-wrap` guards on header rows, switch labels, and KPI tiles.
  - **Original Muslim-Friendly Chess Piece Set:**
    - `ChessPieceIcon`: `viewBox="0 0 64 64"`, `data-piece-set="crescent-original-v1"`, `data-piece-type={piece.type}`, `data-piece-color={piece.color}`, plus explicit `data-motif` markers (`crescent-star` on King, `architectural-dome` on Bishop) rendered with crisp contrast for both White and Black pieces on all six board themes.
  - **Board Color Theme Picker:**
    - Six themes (`Walnut`, `Emerald`, `Green`, `Ocean`, `Sand`, `Slate`) displayed with dual-tone mini checkerboard swatches and accessible `aria-pressed` / `aria-label` state.
