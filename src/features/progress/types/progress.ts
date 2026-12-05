export type DrillMode = "coordinate" | "opening" | "endgame";

export interface CoordinateStats {
  sessionsCompleted: number;
  totalAttempts: number;
  totalCorrect: number;
  bestStreak: number;
  bestScoreIn60s: number;
  lastPlayedAt: string | null;
}

export interface ItemProgressRecord {
  itemId: string;
  attempts: number;
  completions: number;
  bestAccuracy: number;
  isMastered: boolean;
  lastPlayedAt: string | null;
}

export interface SessionLogEntry {
  id: string;
  mode: DrillMode;
  itemId: string;
  title: string;
  accuracy: number;
  completedAt: string;
  details: string;
}

export interface TrainingProgress {
  version: 1;
  coordinateStats: CoordinateStats;
  openingProgress: Record<string, ItemProgressRecord>;
  endgameProgress: Record<string, ItemProgressRecord>;
  recentSessions: SessionLogEntry[];
}

export interface ProgressLoadState {
  progress: TrainingProgress;
  warningMessage: string | null;
}

export type CoordinateDrillVariant =
  | "find-square"
  | "square-color"
  | "name-square";

export interface RecordCoordinateSessionPayload {
  attempts: number;
  correct: number;
  bestStreak: number;
  durationSeconds: number;
  isTimed60s: boolean;
  isBlindfold: boolean;
  drillVariant?: CoordinateDrillVariant;
}

export interface RecordOpeningResultPayload {
  openingId: string;
  title: string;
  totalPlayerMoves: number;
  mistakes: number;
  hintsUsed: number;
  isCompleted: boolean;
}

export interface RecordEndgameResultPayload {
  endgameId: string;
  title: string;
  movesPlayed: number;
  mistakes: number;
  hintsUsed: number;
  isCompleted: boolean;
}

export interface CatalogProgressItemRef {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  side?: "white" | "black";
}

export interface ProgressOverviewMetrics {
  overallAccuracy: number;
  coordinateAccuracy: number;
  openingsMastered: number;
  openingsCompleted: number;
  totalOpenings: number;
  endgamesMastered: number;
  endgamesCompleted: number;
  totalEndgames: number;
  totalSessionsCompleted: number;
}
