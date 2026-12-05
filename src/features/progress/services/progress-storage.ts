import {
  readValidatedStorage,
  removeStorageKey,
  writeValidatedStorage,
} from "@/lib/local-storage";
import { calculateAccuracy } from "@/utils/calculate-accuracy";
import { trainingProgressSchema } from "../schemas/progress-schema";
import type {
  ItemProgressRecord,
  ProgressLoadState,
  ProgressOverviewMetrics,
  RecordCoordinateSessionPayload,
  RecordEndgameResultPayload,
  RecordOpeningResultPayload,
  SessionLogEntry,
  TrainingProgress,
} from "../types/progress";

export const PROGRESS_STORAGE_KEY = "chess-trainer:progress:v1";
const MAX_RECENT_SESSIONS = 20;

export function createEmptyProgress(): TrainingProgress {
  return {
    version: 1,
    coordinateStats: {
      sessionsCompleted: 0,
      totalAttempts: 0,
      totalCorrect: 0,
      bestStreak: 0,
      bestScoreIn60s: 0,
      lastPlayedAt: null,
    },
    openingProgress: {},
    endgameProgress: {},
    recentSessions: [],
  };
}

function createSessionId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function appendRecentSession(
  existing: SessionLogEntry[],
  entry: SessionLogEntry,
): SessionLogEntry[] {
  return [entry, ...existing].slice(0, MAX_RECENT_SESSIONS);
}

export async function getTrainingProgress(): Promise<ProgressLoadState> {
  const readResult = readValidatedStorage(
    PROGRESS_STORAGE_KEY,
    trainingProgressSchema,
  );

  if (readResult.status === "ok" && readResult.data) {
    return {
      progress: readResult.data,
      warningMessage: null,
    };
  }

  if (readResult.status === "corrupted") {
    const fresh = createEmptyProgress();
    writeValidatedStorage(PROGRESS_STORAGE_KEY, fresh, trainingProgressSchema);
    return {
      progress: fresh,
      warningMessage: readResult.errorMessage,
    };
  }

  return {
    progress: createEmptyProgress(),
    warningMessage: null,
  };
}

function persistProgress(next: TrainingProgress): ProgressLoadState {
  const writeResult = writeValidatedStorage(
    PROGRESS_STORAGE_KEY,
    next,
    trainingProgressSchema,
  );
  return {
    progress: next,
    warningMessage: writeResult.isOk ? null : writeResult.errorMessage,
  };
}

export async function saveCoordinateSession(
  payload: RecordCoordinateSessionPayload,
): Promise<ProgressLoadState> {
  const { progress } = await getTrainingProgress();
  const now = new Date().toISOString();
  const accuracy = calculateAccuracy(payload.correct, payload.attempts);

  const nextCoordinateStats = {
    sessionsCompleted: progress.coordinateStats.sessionsCompleted + 1,
    totalAttempts: progress.coordinateStats.totalAttempts + payload.attempts,
    totalCorrect: progress.coordinateStats.totalCorrect + payload.correct,
    bestStreak: Math.max(progress.coordinateStats.bestStreak, payload.bestStreak),
    bestScoreIn60s: payload.isTimed60s
      ? Math.max(progress.coordinateStats.bestScoreIn60s, payload.correct)
      : progress.coordinateStats.bestScoreIn60s,
    lastPlayedAt: now,
  };

  const modeNote = payload.isBlindfold ? "Blindfold" : "Standard";
  const variant = payload.drillVariant ?? "find-square";
  const sessionTitle =
    variant === "square-color"
      ? "Coordinate Drill: Square Color"
      : variant === "name-square"
        ? `Coordinate Drill: Name Square (${modeNote})`
        : `Coordinate Drill (${modeNote})`;
  const sessionItemId =
    variant === "find-square"
      ? payload.isBlindfold
        ? "coordinate-blindfold"
        : "coordinate-standard"
      : `coordinate-${variant}${payload.isBlindfold ? "-blindfold" : ""}`;

  const sessionEntry: SessionLogEntry = {
    id: createSessionId("coord"),
    mode: "coordinate",
    itemId: sessionItemId,
    title: sessionTitle,
    accuracy,
    completedAt: now,
    details: `${payload.correct}/${payload.attempts} correct, best streak ${payload.bestStreak}`,
  };

  const next: TrainingProgress = {
    ...progress,
    coordinateStats: nextCoordinateStats,
    recentSessions: appendRecentSession(progress.recentSessions, sessionEntry),
  };

  return persistProgress(next);
}

export async function saveOpeningResult(
  payload: RecordOpeningResultPayload,
): Promise<ProgressLoadState> {
  const { progress } = await getTrainingProgress();
  const now = new Date().toISOString();
  const totalAttempts = payload.totalPlayerMoves + payload.mistakes;
  const accuracy = calculateAccuracy(payload.totalPlayerMoves, totalAttempts);
  const didMasterThisRun =
    payload.isCompleted && accuracy >= 85 && payload.hintsUsed === 0;

  const previous = progress.openingProgress[payload.openingId];
  const updatedRecord: ItemProgressRecord = {
    itemId: payload.openingId,
    attempts: (previous?.attempts ?? 0) + 1,
    completions: (previous?.completions ?? 0) + (payload.isCompleted ? 1 : 0),
    bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
    isMastered: Boolean(previous?.isMastered || didMasterThisRun),
    lastPlayedAt: now,
  };

  const sessionEntry: SessionLogEntry = {
    id: createSessionId("open"),
    mode: "opening",
    itemId: payload.openingId,
    title: payload.title,
    accuracy,
    completedAt: now,
    details: `${payload.mistakes} mistake${payload.mistakes === 1 ? "" : "s"}, ${payload.hintsUsed} hint${payload.hintsUsed === 1 ? "" : "s"}`,
  };

  const next: TrainingProgress = {
    ...progress,
    openingProgress: {
      ...progress.openingProgress,
      [payload.openingId]: updatedRecord,
    },
    recentSessions: appendRecentSession(progress.recentSessions, sessionEntry),
  };

  return persistProgress(next);
}

export async function saveEndgameResult(
  payload: RecordEndgameResultPayload,
): Promise<ProgressLoadState> {
  const { progress } = await getTrainingProgress();
  const now = new Date().toISOString();
  const totalAttempts = Math.max(1, payload.movesPlayed + payload.mistakes);
  const accuracy = calculateAccuracy(payload.movesPlayed, totalAttempts);
  const didMasterThisRun =
    payload.isCompleted && payload.mistakes <= 1 && payload.hintsUsed === 0;

  const previous = progress.endgameProgress[payload.endgameId];
  const updatedRecord: ItemProgressRecord = {
    itemId: payload.endgameId,
    attempts: (previous?.attempts ?? 0) + 1,
    completions: (previous?.completions ?? 0) + (payload.isCompleted ? 1 : 0),
    bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
    isMastered: Boolean(previous?.isMastered || didMasterThisRun),
    lastPlayedAt: now,
  };

  const sessionEntry: SessionLogEntry = {
    id: createSessionId("endgame"),
    mode: "endgame",
    itemId: payload.endgameId,
    title: payload.title,
    accuracy,
    completedAt: now,
    details: `${payload.movesPlayed} moves, ${payload.mistakes} mistake${payload.mistakes === 1 ? "" : "s"}`,
  };

  const next: TrainingProgress = {
    ...progress,
    endgameProgress: {
      ...progress.endgameProgress,
      [payload.endgameId]: updatedRecord,
    },
    recentSessions: appendRecentSession(progress.recentSessions, sessionEntry),
  };

  return persistProgress(next);
}

export async function clearTrainingProgress(): Promise<ProgressLoadState> {
  removeStorageKey(PROGRESS_STORAGE_KEY);
  return {
    progress: createEmptyProgress(),
    warningMessage: null,
  };
}

export function computeProgressMetrics(
  progress: TrainingProgress,
  totalOpenings: number,
  totalEndgames: number,
): ProgressOverviewMetrics {
  const openingRecords = Object.values(progress.openingProgress);
  const endgameRecords = Object.values(progress.endgameProgress);

  const openingsMastered = openingRecords.filter((item) => item.isMastered).length;
  const openingsCompleted = openingRecords.filter(
    (item) => item.completions > 0,
  ).length;
  const endgamesMastered = endgameRecords.filter((item) => item.isMastered).length;
  const endgamesCompleted = endgameRecords.filter(
    (item) => item.completions > 0,
  ).length;

  const coordinateAccuracy = calculateAccuracy(
    progress.coordinateStats.totalCorrect,
    progress.coordinateStats.totalAttempts,
  );

  const sessionAccuracies = progress.recentSessions.map((entry) => entry.accuracy);
  const overallAccuracy =
    sessionAccuracies.length > 0
      ? Math.round(
          sessionAccuracies.reduce((sum, value) => sum + value, 0) /
            sessionAccuracies.length,
        )
      : coordinateAccuracy;

  const totalSessionsCompleted =
    progress.coordinateStats.sessionsCompleted +
    openingRecords.reduce((sum, record) => sum + record.completions, 0) +
    endgameRecords.reduce((sum, record) => sum + record.completions, 0);

  return {
    overallAccuracy,
    coordinateAccuracy,
    openingsMastered,
    openingsCompleted,
    totalOpenings,
    endgamesMastered,
    endgamesCompleted,
    totalEndgames,
    totalSessionsCompleted,
  };
}
