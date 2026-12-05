import { setupServer } from "msw/node";

// Shared MSW server for integration tests (docs/frontend/testing.md).
// Feature tests register route handlers via server.use(...) when network mocks are needed.
export const server = setupServer();
