import { describe, expect, it } from "vitest";
import { STANDARD_START_FEN, applySanMove } from "@/features/chess-board";
import {
  OPENINGS_CATALOG,
  countPlayerMovesInOpening,
  evaluateOpeningPlayerMove,
  getExpectedOpeningMove,
  getOpeningById,
} from "@/features/opening-trainer";

describe("openings-catalog and drill engine", () => {
  it("contains exactly 20 core openings split into 10 White and 10 Black lines", () => {
    const whiteOpenings = OPENINGS_CATALOG.filter(
      (opening) => opening.side === "white",
    );
    const blackOpenings = OPENINGS_CATALOG.filter(
      (opening) => opening.side === "black",
    );
    const uniqueIds = new Set(OPENINGS_CATALOG.map((opening) => opening.id));

    expect(OPENINGS_CATALOG).toHaveLength(20);
    expect(whiteOpenings).toHaveLength(10);
    expect(blackOpenings).toHaveLength(10);
    expect(uniqueIds.size).toBe(20);
  });

  it("replays every move of all 20 openings legally from the standard starting position", () => {
    for (const opening of OPENINGS_CATALOG) {
      let currentFen = STANDARD_START_FEN;

      for (const step of opening.moves) {
        const applied = applySanMove(currentFen, step.san);
        expect(
          applied.isOk,
          `Opening "${opening.name}" failed on move "${step.san}"`,
        ).toBe(true);
        if (applied.isOk) {
          currentFen = applied.fen;
        }
      }

      expect(countPlayerMovesInOpening(opening)).toBeGreaterThanOrEqual(5);
    }
  });

  it("confirms correct main-line moves and flags off-line moves as mistakes", () => {
    const italian = getOpeningById("italian-game");
    expect(italian).toBeDefined();
    if (!italian) return;

    const expectedFirst = getExpectedOpeningMove(italian, STANDARD_START_FEN, 0);
    expect(expectedFirst?.san).toBe("e4");

    const mistake = evaluateOpeningPlayerMove(italian, STANDARD_START_FEN, 0, {
      from: "d2",
      to: "d4",
    });
    expect(mistake.outcome).toBe("mistake");

    const correct = evaluateOpeningPlayerMove(italian, STANDARD_START_FEN, 0, {
      from: "e2",
      to: "e4",
    });
    expect(correct.outcome).toBe("correct");
  });
});
