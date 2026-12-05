// Enforces docs/architecture/dependency-rules.md and module-boundaries.md.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular dependencies across modules are forbidden.",
      from: {},
      to: { circular: true },
    },
    {
      name: "no-cross-feature-internals",
      severity: "error",
      comment:
        "A feature slice may not reach into another feature's internals. " +
        "Cross-feature use must go through the target feature's public barrel (index.ts).",
      from: { path: "^src/features/([^/]+)/.+" },
      to: {
        path: "^src/features/([^/]+)/.+",
        pathNot: [
          "^src/features/$1/.+",
          "^src/features/[^/]+/index\\.(ts|tsx)$",
        ],
      },
    },
    {
      name: "no-shared-to-features",
      severity: "error",
      comment:
        "Shared domain-agnostic modules must not depend on feature modules or app routes.",
      from: { path: "^src/(components|hooks|lib|utils|types)/.+" },
      to: { path: "^src/(features|app)/.+" },
    },
    {
      name: "no-direct-chess-js-outside-chess-board",
      severity: "error",
      comment:
        "chess.js must be wrapped inside src/features/chess-board/services/chess-engine.ts (ADR-0005).",
      from: {
        path: "^src/.+",
        pathNot: "^src/features/chess-board/services/chess-engine\\.ts$",
      },
      to: { path: "node_modules/chess\\.js" },
    },
    {
      name: "ui-cannot-import-data-layer-directly",
      severity: "error",
      comment:
        "UI components must not import raw storage/data layers directly. " +
        "Go through feature services/hooks per docs/frontend/FRONTEND_GUIDELINE.md.",
      from: {
        path: "^src/(features/[^/]+/components|components|app)/.+",
      },
      to: {
        path: "^src/(features/[^/]+/(repositories|api-client|db)|lib/local-storage|lib/db|server/db)",
      },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
