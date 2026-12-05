import {
  applyMove,
  applySanMove,
  type ChessSquare,
  type MoveRecord,
  type PieceColor,
  type PromotionPiece,
} from "@/features/chess-board";
import type { OpeningLine } from "../types/opening";

export function getPlayerColorForOpening(opening: OpeningLine): PieceColor {
  return opening.side === "white" ? "w" : "b";
}

export function isPlayerTurnInOpening(
  opening: OpeningLine,
  plyIndex: number,
): boolean {
  if (plyIndex >= opening.moves.length) {
    return false;
  }
  const isWhiteTurn = plyIndex % 2 === 0;
  return opening.side === "white" ? isWhiteTurn : !isWhiteTurn;
}

export function countPlayerMovesInOpening(opening: OpeningLine): number {
  let count = 0;
  for (let ply = 0; ply < opening.moves.length; ply += 1) {
    if (isPlayerTurnInOpening(opening, ply)) {
      count += 1;
    }
  }
  return count;
}

export interface ExpectedOpeningMove {
  san: string;
  from: ChessSquare;
  to: ChessSquare;
  promotion?: PromotionPiece;
  coachingNote: string;
}

export function getExpectedOpeningMove(
  opening: OpeningLine,
  currentFen: string,
  plyIndex: number,
): ExpectedOpeningMove | null {
  const step = opening.moves[plyIndex];
  if (!step) {
    return null;
  }

  const applied = applySanMove(currentFen, step.san);
  if (!applied.isOk) {
    return null;
  }

  return {
    san: applied.move.san,
    from: applied.move.from,
    to: applied.move.to,
    promotion: applied.move.promotion,
    coachingNote: step.coachingNote,
  };
}

export type OpeningMoveEvaluation =
  | {
      outcome: "correct";
      move: MoveRecord;
      nextFen: string;
      coachingNote: string;
      isLineComplete: boolean;
    }
  | {
      outcome: "mistake";
      playedSan: string;
      expectedSan: string;
      hintFrom: ChessSquare;
      hintTo: ChessSquare;
      detail: string;
    }
  | {
      outcome: "illegal";
      detail: string;
    };

export function evaluateOpeningPlayerMove(
  opening: OpeningLine,
  currentFen: string,
  plyIndex: number,
  candidate: { from: ChessSquare; to: ChessSquare; promotion?: PromotionPiece },
): OpeningMoveEvaluation {
  const expected = getExpectedOpeningMove(opening, currentFen, plyIndex);
  if (!expected) {
    return {
      outcome: "illegal",
      detail: "This opening line is already complete.",
    };
  }

  const played = applyMove(currentFen, candidate);
  if (!played.isOk) {
    return {
      outcome: "illegal",
      detail: played.error,
    };
  }

  if (played.move.san === expected.san) {
    const nextPly = plyIndex + 1;
    return {
      outcome: "correct",
      move: {
        ...played.move,
        ply: nextPly,
      },
      nextFen: played.fen,
      coachingNote: expected.coachingNote,
      isLineComplete: nextPly >= opening.moves.length,
    };
  }

  return {
    outcome: "mistake",
    playedSan: played.move.san,
    expectedSan: expected.san,
    hintFrom: expected.from,
    hintTo: expected.to,
    detail: `You played ${played.move.san}, which leaves the ${opening.name} main line. Try again or use Hint.`,
  };
}

export function executeOpponentOpeningMove(
  opening: OpeningLine,
  currentFen: string,
  plyIndex: number,
): {
  isOk: true;
  move: MoveRecord;
  nextFen: string;
  coachingNote: string;
  isLineComplete: boolean;
} | {
  isOk: false;
  error: string;
} {
  const step = opening.moves[plyIndex];
  if (!step) {
    return { isOk: false, error: "No opponent move remaining." };
  }

  const applied = applySanMove(currentFen, step.san);
  if (!applied.isOk) {
    return { isOk: false, error: applied.error };
  }

  const nextPly = plyIndex + 1;
  return {
    isOk: true,
    move: {
      ...applied.move,
      ply: nextPly,
    },
    nextFen: applied.fen,
    coachingNote: step.coachingNote,
    isLineComplete: nextPly >= opening.moves.length,
  };
}
