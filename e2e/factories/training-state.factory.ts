export const PROGRESS_STORAGE_KEY = "chess-trainer:progress:v1";

export function buildSeededBrowserProgress() {
  return {
    version: 1,
    coordinateStats: {
      sessionsCompleted: 1,
      totalAttempts: 10,
      totalCorrect: 9,
      bestStreak: 7,
      bestScoreIn60s: 9,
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
    endgameProgress: {},
    recentSessions: [
      {
        id: "e2e-open-1",
        mode: "opening",
        itemId: "italian-game",
        title: "Italian Game",
        accuracy: 100,
        completedAt: "2026-12-04T12:05:00.000Z",
        details: "0 mistakes, 0 hints",
      },
    ],
  };
}
