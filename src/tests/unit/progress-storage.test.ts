import { describe, expect, it } from "vitest";
import {
  PROGRESS_STORAGE_KEY,
  clearTrainingProgress,
  computeProgressMetrics,
  getTrainingProgress,
  saveCoordinateSession,
  saveEndgameResult,
  saveOpeningResult,
} from "@/features/progress";

describe("progress-storage service", () => {
  it("returns empty defaults when storage has no saved progress", async () => {
    const state = await getTrainingProgress();
    expect(state.warningMessage).toBeNull();
    expect(state.progress.coordinateStats.sessionsCompleted).toBe(0);
    expect(state.progress.recentSessions).toHaveLength(0);
  });

  it("persists coordinate, opening, and endgame progress and computes mastery", async () => {
    await saveCoordinateSession({
      attempts: 10,
      correct: 9,
      bestStreak: 6,
      durationSeconds: 60,
      isTimed60s: true,
      isBlindfold: true,
    });

    await saveOpeningResult({
      openingId: "italian-game",
      title: "Italian Game",
      totalPlayerMoves: 5,
      mistakes: 0,
      hintsUsed: 0,
      isCompleted: true,
    });

    await saveEndgameResult({
      endgameId: "lucena-position",
      title: "Lucena Position (Building the Bridge)",
      movesPlayed: 7,
      mistakes: 1,
      hintsUsed: 0,
      isCompleted: true,
    });

    const loaded = await getTrainingProgress();
    const metrics = computeProgressMetrics(loaded.progress, 20, 8);

    expect(loaded.progress.coordinateStats.bestStreak).toBe(6);
    expect(loaded.progress.coordinateStats.bestScoreIn60s).toBe(9);
    expect(loaded.progress.openingProgress["italian-game"]?.isMastered).toBe(
      true,
    );
    expect(loaded.progress.endgameProgress["lucena-position"]?.isMastered).toBe(
      true,
    );
    expect(metrics.openingsMastered).toBe(1);
    expect(metrics.endgamesMastered).toBe(1);
    expect(loaded.progress.recentSessions).toHaveLength(3);

    await clearTrainingProgress();
    const afterClear = await getTrainingProgress();
    expect(afterClear.progress.recentSessions).toHaveLength(0);
  });

  it("recovers cleanly when local storage contains malformed JSON", async () => {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, "{not-valid-json");

    const state = await getTrainingProgress();
    expect(state.warningMessage).not.toBeNull();
    expect(state.progress.version).toBe(1);
    expect(state.progress.recentSessions).toHaveLength(0);
  });
});
