export { ProgressSummaryView } from "./components/ProgressSummaryView";
export type { ProgressSummaryViewProps } from "./components/ProgressSummaryView";
export { TrainingHubView } from "./components/TrainingHubView";
export type { TrainingHubViewProps } from "./components/TrainingHubView";
export {
  PROGRESS_QUERY_KEY,
  useTrainingProgress,
} from "./hooks/useTrainingProgress";
export {
  coordinateStatsSchema,
  itemProgressSchema,
  sessionLogEntrySchema,
  trainingProgressSchema,
} from "./schemas/progress-schema";
export {
  PROGRESS_STORAGE_KEY,
  clearTrainingProgress,
  computeProgressMetrics,
  createEmptyProgress,
  getTrainingProgress,
  saveCoordinateSession,
  saveEndgameResult,
  saveOpeningResult,
} from "./services/progress-storage";
export type {
  CatalogProgressItemRef,
  CoordinateStats,
  DrillMode,
  ItemProgressRecord,
  ProgressLoadState,
  ProgressOverviewMetrics,
  RecordCoordinateSessionPayload,
  RecordEndgameResultPayload,
  RecordOpeningResultPayload,
  SessionLogEntry,
  TrainingProgress,
} from "./types/progress";
