# Technical Design Slice: Square Color and Name-the-Square Board Vision Modes

## Architecture Alignment
- Owning Module / Feature Slice: `src/features/coordinate-drill/` (types, pure service helpers, hook, and view), plus a backward-compatible optional field in `src/features/progress/` (`RecordCoordinateSessionPayload` and `saveCoordinateSession`).
- Affected Layers: Frontend Feature Modules (`coordinate-drill`, `progress`), Unit Tests, Integration Tests, Playwright E2E Tests.
- ADR Compliance:
  - `ADR-0001` (Accepted): All new drill logic stays co-located inside `src/features/coordinate-drill/`; no domain logic leaks into shared folders or `src/app/`.
  - `ADR-0005` (Accepted): Square color evaluation reuses `getSquareColor` and `isValidSquare` through the `@/features/chess-board` public barrel (zero direct `chess.js` usage); progress persistence remains inside `src/features/progress/` using existing `chess-trainer:progress:v1` Zod schema without breaking existing browser data.
- Dependency Direction Check:
  - `src/features/coordinate-drill/*` -> imports `@/features/chess-board` barrel, `@/features/progress` barrel, `@/hooks/useAppUiStore`, `@/lib/board-theme-catalog`, `@/components/ui/*`, `@/utils/*` only.
  - Zero cross-feature internal imports, zero shared-to-feature imports, zero direct `localStorage` imports in UI components; verified by `.dependency-cruiser.cjs`.

## Contract Changes
- **API Contract (`specs/api/`):** None (client-side drill state and local persistence).
- **Database Schema (`specs/database/`):** None. `chess-trainer:progress:v1` schema remains unchanged; `RecordCoordinateSessionPayload` adds optional `drillVariant?: "find-square" | "square-color" | "name-square"` used to format `SessionLogEntry.title` and `itemId`.
- **UI States (`specs/ui/`):**
  - Mode Switcher (`Find Square` | `Square Color` | `Name Square`) inside `CoordinateDrillView` controls, disabled while a session is running.
  - `Square Color` stage replaces the interactive board with a blindfold mental visualization canvas displaying the prompted algebraic square, Light/Dark answer buttons tinted with the active `BOARD_THEME_MAP[boardTheme]` palette (`L` / `D` keyboard shortcuts), and a concise parity primer when idle.
  - `Name Square` stage renders `ChessBoard` with `squareHighlights={{ [targetSquare]: "target" }}` (non-clickable for answering), hides the coordinate string in the header prompt, and provides a `Choices` (4 smart distractor buttons) / `Type` (validated 2-char `<Input>` + `Submit`) response panel directly under the board.
  - All controls enforce `min-w-0` and responsive wrapping for zero border/viewport overflow across `1440px` down to `360px`.
