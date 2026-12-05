import { describe, expect, it } from "vitest";
import {
  ALL_SQUARES,
  STANDARD_START_FEN,
  applyMove,
  getGameStatus,
  getLegalTargetsFromSquare,
  getOrientedSquares,
  isPromotionMove,
  validateFen,
} from "@/features/chess-board";

describe("chess-engine adapter", () => {
  it("lists all 64 algebraic squares and flips orientation accurately", () => {
    const whiteSquares = getOrientedSquares("white");
    const blackSquares = getOrientedSquares("black");

    expect(ALL_SQUARES).toHaveLength(64);
    expect(whiteSquares[0]).toBe("a8");
    expect(whiteSquares[63]).toBe("h1");
    expect(blackSquares[0]).toBe("h1");
    expect(blackSquares[63]).toBe("a8");
  });

  it("returns legal target squares and applies legal moves", () => {
    const targets = getLegalTargetsFromSquare(STANDARD_START_FEN, "e2");
    expect(targets.map((target) => target.to).sort()).toEqual(["e3", "e4"]);

    const moveResult = applyMove(STANDARD_START_FEN, { from: "e2", to: "e4" });
    expect(moveResult.isOk).toBe(true);
    if (moveResult.isOk) {
      expect(moveResult.move.san).toBe("e4");
      expect(moveResult.status.turn).toBe("b");
    }
  });

  it("rejects illegal moves without throwing", () => {
    const moveResult = applyMove(STANDARD_START_FEN, { from: "e2", to: "e5" });
    expect(moveResult.isOk).toBe(false);
  });

  it("detects pawn promotion moves and applies queen promotion", () => {
    const promoFen = "7k/4P3/8/8/8/8/8/4K3 w - - 0 1";
    expect(isPromotionMove(promoFen, "e7", "e8")).toBe(true);

    const applied = applyMove(promoFen, {
      from: "e7",
      to: "e8",
      promotion: "q",
    });
    expect(applied.isOk).toBe(true);
    if (applied.isOk) {
      expect(applied.move.san).toBe("e8=Q+");
      expect(applied.status.isCheck).toBe(true);
    }
  });

  it("detects checkmate and stalemate statuses", () => {
    const checkmateFen =
      "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
    const stalemateFen = "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1";

    const mateStatus = getGameStatus(checkmateFen);
    expect(mateStatus.isCheckmate).toBe(true);
    expect(mateStatus.winner).toBe("b");

    const staleStatus = getGameStatus(stalemateFen);
    expect(staleStatus.isStalemate).toBe(true);
    expect(staleStatus.isDraw).toBe(true);
  });

  it("validates FEN strings and rejects malformed FEN input", () => {
    expect(validateFen(STANDARD_START_FEN).isValid).toBe(true);
    expect(validateFen("not-a-valid-fen").isValid).toBe(false);
    expect(validateFen("").isValid).toBe(false);
  });
});
