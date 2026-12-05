import type { TrainingProgress } from "@/features/progress";

export function buildTrainingProgressFixture(
  overrides: Partial<TrainingProgress> = {},
): TrainingProgress {
  return {
    version: 1,
    coordinateStats: {
      sessionsCompleted: 2,
      totalAttempts: 20,
      totalCorrect: 18,
      bestStreak: 9,
      bestScoreIn60s: 15,
      lastPlayedAt: "2026-12-04T12:00:00.000Z",
    },
    openingProgress: {
      "italian-game": {
        itemId: "italian-game",
        attempts: 1,
        completions: 1,
        bestAccuracy: 100,
        isMastered: true,
        lastPlayedAt: "2026-12-04T12:05:00.000Z",
      },
    },
    endgameProgress: {
      "two-rooks-mate": {
        itemId: "two-rooks-mate",
        attempts: 1,
        completions: 1,
        bestAccuracy: 100,
        isMastered: true,
        lastPlayedAt: "2026-12-04T12:10:00.000Z",
      },
    },
    recentSessions: [
      {
        id: "open-1",
        mode: "opening",
        itemId: "italian-game",
        title: "Italian Game",
        accuracy: 100,
        completedAt: "2026-12-04T12:05:00.000Z",
        details: "0 mistakes, 0 hints",
      },
    ],
    ...overrides,
  };
}
