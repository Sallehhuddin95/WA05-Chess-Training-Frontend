import { describe, expect, it } from "vitest";
import {
  evaluateCoordinateClick,
  evaluateSquareColorAnswer,
  formatSquareColorExplanation,
  generateCoordinateChoices,
  pickNextTargetSquare,
  resolveBoardOrientation,
} from "@/features/coordinate-drill";
import { calculateAccuracy } from "@/utils/calculate-accuracy";
import { formatDuration } from "@/utils/format-duration";

describe("coordinate-generator and shared formatting helpers", () => {
  it("never repeats the immediately previous target square", () => {
    const next = pickNextTargetSquare("a8", () => 0);
    expect(next).not.toBe("a8");
  });

  it("increments streak on correct clicks and resets on mistakes", () => {
    const hit1 = evaluateCoordinateClick("e4", "e4", 0, 0);
    expect(hit1).toEqual({ isCorrect: true, nextStreak: 1, nextBestStreak: 1 });

    const hit2 = evaluateCoordinateClick(
      "f7",
      "f7",
      hit1.nextStreak,
      hit1.nextBestStreak,
    );
    expect(hit2).toEqual({ isCorrect: true, nextStreak: 2, nextBestStreak: 2 });

    const miss = evaluateCoordinateClick(
      "c3",
      "d4",
      hit2.nextStreak,
      hit2.nextBestStreak,
    );
    expect(miss).toEqual({ isCorrect: false, nextStreak: 0, nextBestStreak: 2 });
  });

  it("evaluates FIDE square color answers and explains parity accurately", () => {
    const a1Dark = evaluateSquareColorAnswer("a1", "dark", 0, 0);
    expect(a1Dark).toEqual({
      isCorrect: true,
      expectedColor: "dark",
      nextStreak: 1,
      nextBestStreak: 1,
    });

    const e4Light = evaluateSquareColorAnswer("e4", "light", 1, 1);
    expect(e4Light).toEqual({
      isCorrect: true,
      expectedColor: "light",
      nextStreak: 2,
      nextBestStreak: 2,
    });

    const f6Wrong = evaluateSquareColorAnswer("f6", "light", 2, 2);
    expect(f6Wrong).toEqual({
      isCorrect: false,
      expectedColor: "dark",
      nextStreak: 0,
      nextBestStreak: 2,
    });

    expect(formatSquareColorExplanation("f6")).toMatch(/f6 is a dark square/i);
    expect(formatSquareColorExplanation("e4")).toMatch(/e4 is a light square/i);
  });

  it("generates 4 unique valid coordinate choices always including the target square", () => {
    const testSquares = ["a1", "e4", "h8", "c6"] as const;
    for (const target of testSquares) {
      const choices = generateCoordinateChoices(target, () => 0.35);
      expect(choices).toHaveLength(4);
      expect(new Set(choices).size).toBe(4);
      expect(choices).toContain(target);
      for (const square of choices) {
        expect(square).toMatch(/^[a-h][1-8]$/);
      }
    }
  });

  it("resolves board orientation deterministically", () => {
    expect(resolveBoardOrientation("white")).toBe("white");
    expect(resolveBoardOrientation("black")).toBe("black");
    expect(resolveBoardOrientation("random", () => 0.1)).toBe("white");
    expect(resolveBoardOrientation("random", () => 0.9)).toBe("black");
  });

  it("formats durations and calculates accuracy percentages cleanly", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(65)).toBe("01:05");
    expect(calculateAccuracy(0, 0)).toBe(0);
    expect(calculateAccuracy(2, 3)).toBe(67);
    expect(calculateAccuracy(10, 10)).toBe(100);
  });
});
