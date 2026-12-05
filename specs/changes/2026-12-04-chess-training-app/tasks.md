# Implementation Tasks: Chess Opening and Endgame Training Web Application

Rules for AI Coding Agents:
1. Execute tasks sequentially in dependency order.
2. Each task must verify tests before marking [x].
3. Do not combine multiple architectural layers in a single unverified step.

## Phase 1: Contracts, Scaffold, and Failing Tests
- [x] T1.1: Initialize Next.js App Router, strict TypeScript, Tailwind CSS, shadcn/ui primitives, TanStack Query, Zod, chess.js, Vitest, RTL, MSW, Playwright, and dependency-cruiser configs (Refs: REQ-001, REQ-012).
- [x] T1.2: Define Tier 1 global types, storage adapter, QueryProvider with centralized cache error handling, and shared Vitest fixtures/factories/MSW server (Refs: REQ-010, REQ-012).
- [x] T1.3: Write unit tests for chess engine adapter, progress Zod schema, coordinate generator, all 20 opening main lines, and all endgame positions (Refs: REQ-001, REQ-005, REQ-007, REQ-009, REQ-011, REQ-012).

## Phase 2: Core Implementation
- [x] T2.1: Implement `src/features/chess-board/` engine adapter, Staunton SVG piece renderer, interactive chessboard UI, promotion dialog, move history navigation, orientation toggle, and visual feedback states (Refs: REQ-001, REQ-002, REQ-003, REQ-004, REQ-011).
- [x] T2.2: Implement `src/features/progress/` Zod schemas, local storage service, TanStack Query hooks, and progress summary UI components (Refs: REQ-010, REQ-012).
- [x] T2.3: Implement `src/features/coordinate-drill/` prompt engine, blindfold coordinate toggle, session timer, accuracy and streak tracking, and drill UI (Refs: REQ-005, REQ-006, REQ-010).
- [x] T2.4: Implement `src/features/opening-trainer/` 20-opening dataset (10 White, 10 Black), guided repertoire engine with opponent auto-moves, hints, blunder alerts, and trainer UI (Refs: REQ-007, REQ-008, REQ-010, REQ-011).
- [x] T2.5: Implement `src/features/endgame-trainer/` 8 endgame positions, minimax defender and guided classical technique engine, blunder detection, hints, and trainer UI (Refs: REQ-009, REQ-010, REQ-011).
- [x] T2.6: Wire Next.js App Router pages, layout shell, responsive navigation, and route/section error boundaries (Refs: REQ-001, REQ-004, REQ-005, REQ-008, REQ-009, REQ-010, REQ-012).

## Phase 3: Verification and Spec Sync
- [x] T3.1: Add RTL integration tests covering interactive board, coordinate drill, opening trainer, endgame trainer, and progress persistence, and add Playwright E2E tests for desktop and mobile viewports (Refs: REQ-001, REQ-002, REQ-003, REQ-005, REQ-006, REQ-008, REQ-009, REQ-010).
- [x] T3.2: Run unit tests, integration tests, dependency-cruiser, TypeScript typecheck, ESLint, Next.js production build, and Playwright verification on desktop and mobile viewports (Refs: REQ-001, REQ-007, REQ-012).
- [x] T3.3: Validate spec schemas with `scripts/validate-specs.sh` and fold verified deltas into canonical `specs/features/`, `specs/ui/`, and `specs/acceptance/` (Refs: REQ-001, REQ-007, REQ-010).
