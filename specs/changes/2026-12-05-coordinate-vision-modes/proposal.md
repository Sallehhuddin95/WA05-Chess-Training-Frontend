# Change Proposal: Square Color and Name-the-Square Board Vision Modes

## Status
Merged

## Goal
- Problem Statement: The Board Coordinate & Vision Drill (`/drills/coordinates`) currently supports only a single drill mechanic (click the prompted algebraic coordinate), which limits mental board visualization and reverse coordinate recognition practice.
- Business/Technical Outcome: Learners can switch between three complementary board vision modes inside `/drills/coordinates` — **Find Square** (existing), **Square Color** (blindfold Light vs. Dark mental visualization using active board theme swatches and keyboard shortcuts), and **Name Square** (reverse mode where a square lights up on the board and the learner identifies it via smart multiple-choice buttons or direct keyboard typing) — with full timer, streak, accuracy, and local progress tracking.

## In Scope
- Add a 3-mode selector (`Find Square`, `Square Color`, `Name Square`) to `/drills/coordinates` (`CoordinateDrillView` and `useCoordinateDrill`).
- Implement **Square Color** mode with a dedicated blindfold visualization canvas (masking the board while active so players visualize mentally), Light/Dark answer buttons styled with the active board color theme, `L`/`D` keyboard shortcuts, parity explanation feedback (`a1` is dark), and streak/accuracy tracking.
- Implement **Name Square (Reverse)** mode highlighting the target square on the board with selectable **Choices** (4 smart plausible distractors including perspective-mirror and adjacent file/rank) or **Type** (validated 2-character algebraic input) answer styles, supporting White/Black/Random perspective and Blindfold label hiding.
- Extend `RecordCoordinateSessionPayload` with an optional backward-compatible `drillVariant` field so `/progress` recent sessions label which coordinate vision mode was completed.
- Add unit, RTL integration, and Playwright E2E tests covering both new modes, invalid typed coordinate validation, and zero horizontal/border overflow across desktop and mobile viewports.

## Out of Scope
- Piece-attack / Knight-jump pathfinding drills or move-by-notation drills (may be proposed separately later).
- Separate mastery leaderboards or breaking changes to the `chess-trainer:progress:v1` storage schema.

## Delta Summary
### ADDED
- `src/features/coordinate-drill/services/coordinate-generator.ts`: Pure helpers `evaluateSquareColorAnswer`, `generateCoordinateChoices`, and `formatSquareColorExplanation`.
- `src/features/coordinate-drill/components/CoordinateDrillView.tsx`: Mode switcher (`Find Square`, `Square Color`, `Name Square`), blindfold Square Color visualization stage with themed Light/Dark buttons and `L`/`D` shortcuts, and Name Square response controls (`Choices` and `Type` modes with validation).

### MODIFIED
- `src/features/coordinate-drill/types/coordinate-drill.ts` and `src/features/coordinate-drill/index.ts`: Added `CoordinateDrillMode`, `NameSquareInputMode`, `SquareColor`, and `SquareColorEvaluation` types and barrel exports.
- `src/features/coordinate-drill/hooks/useCoordinateDrill.ts`: Extended drill hook to manage all three vision modes, keyboard shortcuts, smart choices, typed input validation, and variant-tagged session persistence.
- `src/features/progress/types/progress.ts` and `src/features/progress/services/progress-storage.ts`: Added optional `drillVariant` metadata on `RecordCoordinateSessionPayload` to display descriptive session titles in `/progress`.

### REMOVED
- None.
