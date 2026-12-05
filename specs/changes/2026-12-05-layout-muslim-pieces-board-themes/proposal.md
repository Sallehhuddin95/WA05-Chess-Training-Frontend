# Change Proposal: Responsive Overflow Fixes, Original Muslim-Friendly Chess Pieces, and Persisted Board Color Themes

## Status
Merged

## Goal
- Problem Statement: Narrow desktop drill action columns and unguarded mobile containers cause metric labels (`Accuracy`, `Mistakes`, `Moves`), FEN strings, and progress tabs to overlap borders or overflow viewports; the current chess piece SVGs use third-party Cburnett paths (CC BY-SA / GPL) containing Christian cross symbols on both the King and Bishop; and board color switching is limited to three non-persisted header text buttons.
- Business/Technical Outcome: Every route renders with zero text-border overlap or viewport overflow across desktop and mobile viewports; all six chess pieces use 100% original, copyright-free Muslim-friendly SVG artwork (crescent moon and star King, architectural dome Bishop); and users can choose from six visual board color themes with Zod-validated local persistence.

## In Scope
- Audit and fix text-border overlap and horizontal overflow bugs across all routes (`/`, `/board`, `/drills/coordinates`, `/drills/openings`, `/drills/endgames`, `/progress`) and shared layout chrome (`AppShell`, `TabsList`, `MoveHistoryControls`).
- Replace all six chess piece SVGs (`p`, `r`, `n`, `b`, `q`, `k`) in `ChessPieceIcon.tsx` with 100% original, freshly authored vector paths (`viewBox="0 0 64 64"`) free of third-party copyright/copyleft obligations, featuring a crescent moon and star King and an architectural dome Bishop with zero cross symbols.
- Expand board color themes to six curated high-contrast palettes (`walnut`, `emerald`, `tournament`, `ocean`, `sandstone`, `slate`) with visual 2-square color swatches, accessible controls in both the top navigation bar and board controls, and Zod-validated `localStorage` persistence (`chess-trainer:board-theme:v1`).
- Add unit, integration, and Playwright E2E regression tests covering piece attributes/artwork contracts, board theme persistence and fallback recovery, and multi-viewport DOM border-overflow checks on all six routes.

## Out of Scope
- Custom user-picked arbitrary hex color wheels or custom SVG piece uploads.
- Multiple switchable piece art packs (the original Muslim-friendly set becomes the canonical piece set for the app).
- Backend preference synchronization or user accounts.

## Delta Summary
### ADDED
- `src/lib/board-theme-catalog.ts`: Six curated board color theme definitions, hex preview swatches, Tailwind square/label classes, and strict Zod theme schema.
- `src/lib/board-theme-storage.ts`: Zod-validated local storage persistence (`chess-trainer:board-theme:v1`) with safe fallback to `walnut`.
- `src/components/layout/BoardThemePicker.tsx`: Accessible board color theme picker with visual 2x2 board swatch previews usable across desktop header, mobile menu, and practice board controls.
- `src/tests/unit/board-theme-storage.test.ts` and `src/tests/integration/chess-pieces-and-themes.test.tsx`: Automated tests for theme storage, original Muslim-friendly piece rendering, and theme switching.

### MODIFIED
- `src/features/chess-board/components/ChessPieceIcon.tsx`: Replaced third-party Cburnett `45x45` SVG paths (including King and Bishop crosses) with 100% original `64x64` Muslim-friendly vector artwork (crescent moon and star King, domed spire Bishop, scalloped diadem Queen, crenellated Rook, minimalist geometric Knight, tapered Pawn).
- `src/features/chess-board/components/ChessBoard.tsx`: Wired all six board theme palettes from `board-theme-catalog.ts` and exposed `data-board-theme` attribute for observable verification.
- `src/hooks/useAppUiStore.ts` and `src/components/layout/AppProviders.tsx`: Added persisted board theme writes and post-mount client hydration to avoid SSR hydration mismatches.
- `src/components/layout/AppShell.tsx`, `src/components/ui/Tabs.tsx`, `src/features/opening-trainer/components/OpeningTrainerView.tsx`, `src/features/endgame-trainer/components/EndgameTrainerView.tsx`, `src/features/chess-board/components/PracticeBoardView.tsx`, `src/features/coordinate-drill/components/CoordinateDrillView.tsx`, `src/features/progress/components/ProgressSummaryView.tsx`, `src/features/progress/components/TrainingHubView.tsx`: Fixed container width proportions, `min-w-0` flex/grid truncation guards, responsive metric tiles, and wrapping tab bars across all viewports.

### REMOVED
- All third-party Wikimedia Cburnett SVG paths (`viewBox="0 0 45 45"`) and Christian cross motifs from `ChessPieceIcon.tsx`.
