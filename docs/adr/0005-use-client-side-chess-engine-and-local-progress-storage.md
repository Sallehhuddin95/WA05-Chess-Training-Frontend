# 0005 Use Client-Side Chess Engine and Local Progress Storage

## Status

Accepted

## Context

This Chess Opening and Endgame Training web application runs as a self-contained frontend training workspace without a dedicated backend server or user accounts in v1. Users need zero-latency legal move validation, move history replay, opening/endgame move verification, and training progress persistence across browser sessions.

Existing ADRs establish a feature-driven frontend (`ADR-0001`) and server-trust boundaries when a backend exists (`ADR-0002`, `ADR-0003`, `ADR-0004`). For a local-only training product, we need an explicit decision on where chess rule evaluation and user progress persistence live so third-party engine APIs and `localStorage` access do not leak across UI components.

## Decision

1. Chess rule enforcement, legal move generation, FEN/SAN handling, and endgame defensive move selection run client-side behind an explicit adapter boundary inside `src/features/chess-board/services/chess-engine.ts` wrapping `chess.js`. UI components and other feature slices must consume chess capabilities through the `@/features/chess-board` public barrel, never by importing `chess.js` directly.
2. Training progress (completed drills, accuracy metrics, coordinate streaks, and mastered openings/endgames) is persisted locally in browser `localStorage` via a domain-agnostic storage helper (`src/lib/local-storage.ts`) and validated with strict Zod schemas inside `src/features/progress/schemas/progress-schema.ts`.
3. Client async state access for progress reads and mutations uses TanStack Query v5 (`src/features/progress/hooks/useTrainingProgress.ts`) so the storage service can later be swapped to a BFF or FastAPI backend (`ADR-0002`, `ADR-0003`, `ADR-0004`) without rewriting UI views.
4. No authentication secrets or tokens are ever stored in `localStorage`, preserving `ADR-0003` and `docs/frontend/FRONTEND_GUIDELINE.md` section 10.

## Consequences

Benefits:

- Instant offline-capable move validation and drill feedback with zero network latency.
- Strict schema validation prevents corrupted browser storage from crashing the UI.
- Isolating `chess.js` and `localStorage` behind service boundaries keeps components testable and preserves migration paths to a server backend.

Costs and tradeoffs:

- Training progress is scoped to a single browser profile and device until optional backend sync is added.
- Client-side endgame move search must stay bounded (shallow depth) to keep interaction snappy on mobile devices.

## Alternatives Considered

### Server-Side Move Validation via FastAPI Backend

Rejected for v1 because the product requirement calls for local browser persistence and immediate client-side drill execution without user accounts or server infrastructure.

### Direct `chess.js` and `localStorage` Usage in Components

Rejected because it violates `docs/architecture/dependency-rules.md` (explicit wrappers around third-party dependencies) and `docs/architecture/module-boundaries.md` (keeping persistence and engine mechanics out of view components).
