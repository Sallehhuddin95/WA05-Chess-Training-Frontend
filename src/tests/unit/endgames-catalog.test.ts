import { describe, expect, it } from "vitest";
import { applySanMove, validateFen } from "@/features/chess-board";
import {
  ENDGAMES_CATALOG,
  getEndgameById,
  isFreePlayEndgameWon,
  pickBestEndgameMove,
} from "@/features/endgame-trainer";

describe("endgames-catalog and endgame engine", () => {
  it("contains valid FEN starting positions and legal guided sequences for all endgames", () => {
    expect(ENDGAMES_CATALOG.length).toBeGreaterThanOrEqual(6);

    for (const drill of ENDGAMES_CATALOG) {
      expect(
        validateFen(drill.fen).isValid,
        `Invalid FEN for endgame "${drill.title}"`,
      ).toBe(true);

      if (drill.mode === "guided-line") {
        expect(drill.guidedLine?.length).toBeGreaterThan(0);
        let currentFen = drill.fen;

        for (const step of drill.guidedLine ?? []) {
          const applied = applySanMove(currentFen, step.san);
          expect(
            applied.isOk,
            `Endgame "${drill.title}" failed on move "${step.san}"`,
          ).toBe(true);
          if (applied.isOk) {
            currentFen = applied.fen;
          }
        }
      } else {
        const bestMove = pickBestEndgameMove(
          drill.fen,
          drill.playerSide === "white" ? "w" : "b",
          2,
        );
        expect(bestMove).not.toBeNull();
      }
    }
  });

  it("detects checkmate victory in free-play checkmate endgames", () => {
    const twoRooks = getEndgameById("two-rooks-mate");
    expect(twoRooks).toBeDefined();
    if (!twoRooks) return;

    const mateFen = "R3k3/7R/8/8/8/8/8/4K3 b - - 0 1";
    const winCheck = isFreePlayEndgameWon(twoRooks, mateFen);
    expect(winCheck.isWon).toBe(true);
  });

  it("detects safe pawn promotion in pawn opposition endgames", () => {
    const opposition = getEndgameById("king-pawn-opposition");
    expect(opposition).toBeDefined();
    if (!opposition) return;

    const promotedFen = "4Q3/3K1k2/8/8/8/8/8/8 b - - 0 1";
    const winCheck = isFreePlayEndgameWon(opposition, promotedFen);
    expect(winCheck.isWon).toBe(true);
  });
});
