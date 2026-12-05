# Implementation Tasks: Responsive Overflow Fixes, Original Muslim-Friendly Chess Pieces, and Persisted Board Color Themes

Rules for AI Coding Agents:
1. Execute tasks sequentially in dependency order.
2. Each task must verify tests before marking [x].
3. Do not combine multiple architectural layers in a single unverified step.

## Phase 1: Contracts and Failing Tests
- [x] T1.1: Create `src/lib/board-theme-catalog.ts` and `src/lib/board-theme-storage.ts` contracts and write failing unit tests in `src/tests/unit/board-theme-storage.test.ts` covering persistence, default selection, and corrupted storage fallback (Refs: REQ-016, REQ-017, REQ-018).
- [x] T1.2: Write failing integration tests in `src/tests/integration/chess-pieces-and-themes.test.tsx` verifying original `64x64` Muslim-friendly piece artwork (crescent-star King, dome Bishop, zero cross paths) and live board color theme switching with persistence (Refs: REQ-014, REQ-015, REQ-016, REQ-017).
- [x] T1.3: Expand Playwright E2E suite in `e2e/specs/chess-training.spec.ts` with multi-route DOM border-overflow assertions and board theme persistence assertions (Refs: REQ-013, REQ-015, REQ-016, REQ-017).

## Phase 2: Core Implementation
- [x] T2.1: Wire persisted board theme state and post-mount hydration in `src/hooks/useAppUiStore.ts` and `src/components/layout/AppProviders.tsx`, and build reusable `src/components/layout/BoardThemePicker.tsx` (Refs: REQ-016, REQ-017, REQ-018).
- [x] T2.2: Author 100% original `64x64` Muslim-friendly SVG artwork for all six chess pieces in `src/features/chess-board/components/ChessPieceIcon.tsx` and update `src/features/chess-board/components/ChessBoard.tsx` to support all six palettes with `data-board-theme` (Refs: REQ-014, REQ-015, REQ-016).
- [x] T2.3: Fix layout overflow and text-border overlap across `AppShell.tsx`, `Tabs.tsx`, `OpeningTrainerView.tsx`, `EndgameTrainerView.tsx`, `PracticeBoardView.tsx`, `CoordinateDrillView.tsx`, `ProgressSummaryView.tsx`, and `TrainingHubView.tsx` (Refs: REQ-013, REQ-016).

## Phase 3: Verification and Spec Sync
- [x] T3.1: Run Vitest unit/integration tests, `npm run lint`, `npm run lint:deps`, `npm run typecheck`, `npm run build`, Playwright E2E tests, and capture visual screenshots of all routes and pieces to verify layout and artwork visually (Refs: REQ-013, REQ-014, REQ-015, REQ-016, REQ-017, REQ-018).
- [x] T3.2: Validate specs with `scripts/validate-specs.sh`, fold verified deltas into canonical `specs/features/chess-training-app.md`, `specs/ui/chess-training-app.md`, and `specs/acceptance/chess-training-app.md`, and mark the change bundle `Merged` (Refs: REQ-013, REQ-014, REQ-015, REQ-016, REQ-017, REQ-018).
