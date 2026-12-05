# Implementation Tasks: Square Color and Name-the-Square Board Vision Modes

Rules for AI Coding Agents:
1. Execute tasks sequentially in dependency order.
2. Each task must verify tests before marking [x].
3. Do not combine multiple architectural layers in a single unverified step.

## Phase 1: Contracts and Failing Tests
- [x] T1.1: Define `CoordinateDrillMode`, `NameSquareInputMode`, `SquareColor`, and `SquareColorEvaluation` types in `src/features/coordinate-drill/types/coordinate-drill.ts` and optional `drillVariant` on `RecordCoordinateSessionPayload` in `src/features/progress/types/progress.ts` (Refs: REQ-019, REQ-020, REQ-021).
- [x] T1.2: Write failing unit tests in `src/tests/unit/coordinate-generator.test.ts` for `evaluateSquareColorAnswer`, `generateCoordinateChoices`, and `formatSquareColorExplanation`, plus failing integration tests in `src/tests/integration/coordinate-drill.test.tsx` for `Square Color` and `Name Square` (`Choices`, `Type`, and invalid input) (Refs: REQ-019, REQ-020, REQ-021, REQ-022).

## Phase 2: Core Implementation
- [x] T2.1: Implement pure domain helpers (`evaluateSquareColorAnswer`, `generateCoordinateChoices`, `formatSquareColorExplanation`) in `src/features/coordinate-drill/services/coordinate-generator.ts`, export via `index.ts`, and support `drillVariant` labeling in `src/features/progress/services/progress-storage.ts` (Refs: REQ-020, REQ-021).
- [x] T2.2: Extend `src/features/coordinate-drill/hooks/useCoordinateDrill.ts` and `src/features/coordinate-drill/components/CoordinateDrillView.tsx` to support `Find Square`, `Square Color` (blindfold stage + `L`/`D` shortcuts + active theme swatches), and `Name Square` (`Choices` + validated `Type` mode) with zero layout overflow (Refs: REQ-019, REQ-020, REQ-021, REQ-022).

## Phase 3: Verification and Spec Sync
- [x] T3.1: Add Playwright E2E coverage for `Square Color` and `Name Square` in `e2e/specs/chess-training.spec.ts`, run Vitest, ESLint, dependency-cruiser, TypeScript typecheck, Next.js production build, multi-viewport overflow audit, and inspect screenshots visually (Refs: REQ-019, REQ-020, REQ-021, REQ-022).
- [x] T3.2: Validate specs, fold verified deltas into canonical `specs/features/chess-training-app.md`, `specs/ui/chess-training-app.md`, and `specs/acceptance/chess-training-app.md`, and mark the change bundle `Merged` (Refs: REQ-019, REQ-020, REQ-021, REQ-022).
