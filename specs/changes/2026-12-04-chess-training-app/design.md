# Technical Design Slice: Chess Opening and Endgame Training Web Application

## Architecture Alignment
- Owning Module / Feature Slice: Frontend feature slices under `src/features/` (`chess-board`, `progress`, `coordinate-drill`, `opening-trainer`, `endgame-trainer`) composed by thin Next.js App Router pages in `src/app/`.
- Affected Layers: Frontend (Next.js App Router, Feature Modules, Shared UI/Lib/Utils, Vitest + RTL + MSW + Playwright Test Layers).
- ADR Compliance:
  - `ADR-0001` (Accepted): Feature-driven frontend under `src/features/[feature-name]/` with domain-agnostic global folders.
  - `ADR-0005` (Accepted): Client-side `chess.js` adapter inside `chess-board` and Zod-validated local storage persistence inside `progress` accessed via TanStack Query v5.
  - `ADR-0002`, `ADR-0003`, `ADR-0004`: Preserved without violation (no backend endpoints yet; no auth tokens or secrets in `localStorage`; all external/persisted input parsed with strict Zod schemas).
- Dependency Direction Check:
  - `src/app/**` -> `@/features/*` public barrels and `@/components/layout/*`
  - `src/features/*` -> `@/components/ui/*`, `@/lib/*`, `@/utils/*`, `@/types/*`, and other feature public barrels (`@/features/<other>`) only
  - `src/components/*`, `src/lib/*`, `src/utils/*`, `src/types/*` -> zero imports from `src/features/*` or `src/app/*`
  - Enforced via `.dependency-cruiser.cjs`.

## Contract Changes
- **API Contract (`specs/api/`):** None in v1 (client-side training engine and browser persistence). TanStack Query keys follow `["progress", "summary"]` so a future BFF route can replace the local storage service cleanly.
- **Database Schema (`specs/database/`):** None in v1. Local storage contract is versioned (`chess-trainer:progress:v1`) and validated by `trainingProgressSchema` in `src/features/progress/schemas/progress-schema.ts`:
  - `version: 1`
  - `coordinateStats`: `{ sessionsCompleted, totalAttempts, totalCorrect, bestStreak, bestScoreIn60s, lastPlayedAt }`
  - `openingProgress`: `Record<string, { openingId, attempts, completions, bestAccuracy, isMastered, lastPlayedAt }>`
  - `endgameProgress`: `Record<string, { endgameId, attempts, completions, bestAccuracy, isMastered, lastPlayedAt }>`
  - `recentSessions`: capped array (max 20) of `{ id, mode, itemId, title, accuracy, completedAt, details }`
- **UI States (`specs/ui/`):**
  - Routes:
    - `src/app/page.tsx`: Training Hub (RSC shell + client progress dashboard)
    - `src/app/board/page.tsx`: Interactive Practice Board
    - `src/app/drills/coordinates/page.tsx`: Coordinate & Vision Drill
    - `src/app/drills/openings/page.tsx`: Opening Repertoire Trainer (20 Core Openings)
    - `src/app/drills/endgames/page.tsx`: Endgame Fundamentals Drill
    - `src/app/progress/page.tsx`: Progress & Session Summary
  - Error Boundaries: `src/app/error.tsx`, `src/app/drills/error.tsx`, `src/components/layout/SectionErrorBoundary.tsx`, plus centralized TanStack Query `QueryCache` / `MutationCache` error banners.
  - Responsive Layout: Two-column desktop layout (board left, coaching/controls right) collapsing cleanly to single-column stacked touch-friendly layout on mobile (`<= 768px`) with zero horizontal overflow.
