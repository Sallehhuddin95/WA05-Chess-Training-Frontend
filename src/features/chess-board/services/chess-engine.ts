import { Chess, type Square as ChessJsSquare } from "chess.js";
import type {
  BoardOrientation,
  BoardPiece,
  ChessFile,
  ChessRank,
  ChessSquare,
  GameStatus,
  LegalMoveDescriptor,
  LegalTarget,
  MoveRecord,
  PieceColor,
  PieceType,
  PromotionPiece,
} from "../types/board";

export const STANDARD_START_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const CHESS_FILES: readonly ChessFile[] = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
] as const;

export const CHESS_RANKS: readonly ChessRank[] = [
  "8",
  "7",
  "6",
  "5",
  "4",
  "3",
  "2",
  "1",
] as const;

export const ALL_SQUARES: readonly ChessSquare[] = CHESS_RANKS.flatMap((rank) =>
  CHESS_FILES.map((file) => `${file}${rank}` as ChessSquare),
);

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

function createChessInstance(fen: string): Chess {
  return new Chess(fen);
}

export function isValidSquare(value: string): value is ChessSquare {
  return /^[a-h][1-8]$/.test(value);
}

export function validateFen(fen: string): { isValid: boolean; error: string | null } {
  const trimmed = fen.trim();
  if (trimmed.length === 0) {
    return { isValid: false, error: "FEN string cannot be empty." };
  }

  try {
    new Chess(trimmed);
    return { isValid: true, error: null };
  } catch {
    return {
      isValid: false,
      error: "Invalid FEN position. Check piece placement and turn fields.",
    };
  }
}

export function getSquareColor(square: ChessSquare): "light" | "dark" {
  const fileIndex = CHESS_FILES.indexOf(square[0] as ChessFile);
  const rankNumber = Number(square[1]);
  return (fileIndex + rankNumber) % 2 === 0 ? "light" : "dark";
}

export function getOrientedSquares(orientation: BoardOrientation): ChessSquare[] {
  const ranks = orientation === "white" ? CHESS_RANKS : [...CHESS_RANKS].reverse();
  const files = orientation === "white" ? CHESS_FILES : [...CHESS_FILES].reverse();
  const squares: ChessSquare[] = [];

  for (const rank of ranks) {
    for (const file of files) {
      squares.push(`${file}${rank}` as ChessSquare);
    }
  }

  return squares;
}

export function getPieceMap(fen: string): Record<string, BoardPiece | undefined> {
  const game = createChessInstance(fen);
  const board = game.board();
  const pieces: Record<string, BoardPiece | undefined> = {};

  for (const row of board) {
    for (const cell of row) {
      if (cell) {
        pieces[cell.square] = {
          type: cell.type as PieceType,
          color: cell.color as PieceColor,
        };
      }
    }
  }

  return pieces;
}

export function getPieceAt(fen: string, square: ChessSquare): BoardPiece | null {
  const game = createChessInstance(fen);
  const piece = game.get(square as ChessJsSquare);
  if (!piece) {
    return null;
  }
  return {
    type: piece.type as PieceType,
    color: piece.color as PieceColor,
  };
}

export function getLegalTargetsFromSquare(
  fen: string,
  from: ChessSquare,
): LegalTarget[] {
  const game = createChessInstance(fen);
  const verboseMoves = game.moves({
    square: from as ChessJsSquare,
    verbose: true,
  });

  const targetMap = new Map<ChessSquare, LegalTarget>();

  for (const move of verboseMoves) {
    const to = move.to as ChessSquare;
    const isCapture = Boolean(move.captured) || move.isEnPassant();
    const isPromotion = Boolean(move.promotion);
    const existing = targetMap.get(to);

    if (!existing) {
      targetMap.set(to, { to, isCapture, isPromotion });
    } else if (isPromotion) {
      existing.isPromotion = true;
    }
  }

  return Array.from(targetMap.values());
}

export function getAllLegalMoves(fen: string): LegalMoveDescriptor[] {
  const game = createChessInstance(fen);
  const verboseMoves = game.moves({ verbose: true });

  return verboseMoves.map((move) => ({
    from: move.from as ChessSquare,
    to: move.to as ChessSquare,
    san: move.san,
    promotion: move.promotion as PromotionPiece | undefined,
    isCapture: Boolean(move.captured) || move.isEnPassant(),
  }));
}

export function isPromotionMove(
  fen: string,
  from: ChessSquare,
  to: ChessSquare,
): boolean {
  const targets = getLegalTargetsFromSquare(fen, from);
  return targets.some((target) => target.to === to && target.isPromotion);
}

export function getGameStatus(fen: string): GameStatus {
  const game = createChessInstance(fen);
  const turn = game.turn() as PieceColor;
  const isCheck = game.isCheck();
  const isCheckmate = game.isCheckmate();
  const isStalemate = game.isStalemate();
  const isDraw = game.isDraw();
  const isGameOver = game.isGameOver();

  let winner: PieceColor | null = null;
  let reason: string | null = null;

  if (isCheckmate) {
    winner = turn === "w" ? "b" : "w";
    reason = winner === "w" ? "White wins by checkmate" : "Black wins by checkmate";
  } else if (isStalemate) {
    reason = "Draw by stalemate";
  } else if (game.isInsufficientMaterial()) {
    reason = "Draw by insufficient material";
  } else if (game.isThreefoldRepetition()) {
    reason = "Draw by repetition";
  } else if (isDraw) {
    reason = "Draw";
  } else if (isCheck) {
    reason = turn === "w" ? "White is in check" : "Black is in check";
  }

  return {
    turn,
    isCheck,
    isCheckmate,
    isStalemate,
    isDraw,
    isGameOver,
    winner,
    reason,
  };
}

export function getKingSquareInCheck(fen: string): ChessSquare | null {
  const game = createChessInstance(fen);
  if (!game.isCheck()) {
    return null;
  }

  const sideInCheck = game.turn();
  const board = game.board();

  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.type === "k" && cell.color === sideInCheck) {
        return cell.square as ChessSquare;
      }
    }
  }

  return null;
}

export type ApplyMoveResult =
  | {
      isOk: true;
      fen: string;
      move: Omit<MoveRecord, "ply">;
      status: GameStatus;
    }
  | {
      isOk: false;
      error: string;
    };

export function applyMove(
  fen: string,
  candidate: { from: ChessSquare; to: ChessSquare; promotion?: PromotionPiece },
): ApplyMoveResult {
  try {
    const game = createChessInstance(fen);
    const result = game.move({
      from: candidate.from,
      to: candidate.to,
      promotion: candidate.promotion,
    });

    if (!result) {
      return {
        isOk: false,
        error: "That move is not legal in this position.",
      };
    }

    const nextFen = game.fen();
    return {
      isOk: true,
      fen: nextFen,
      move: {
        san: result.san,
        from: result.from as ChessSquare,
        to: result.to as ChessSquare,
        color: result.color as PieceColor,
        piece: result.piece as PieceType,
        captured: result.captured as PieceType | undefined,
        promotion: result.promotion as PromotionPiece | undefined,
        fenAfter: nextFen,
      },
      status: getGameStatus(nextFen),
    };
  } catch {
    return {
      isOk: false,
      error: "That move is not legal in this position.",
    };
  }
}

export function applySanMove(fen: string, san: string): ApplyMoveResult {
  try {
    const game = createChessInstance(fen);
    const result = game.move(san);

    if (!result) {
      return {
        isOk: false,
        error: `Move ${san} is not legal in this position.`,
      };
    }

    const nextFen = game.fen();
    return {
      isOk: true,
      fen: nextFen,
      move: {
        san: result.san,
        from: result.from as ChessSquare,
        to: result.to as ChessSquare,
        color: result.color as PieceColor,
        piece: result.piece as PieceType,
        captured: result.captured as PieceType | undefined,
        promotion: result.promotion as PromotionPiece | undefined,
        fenAfter: nextFen,
      },
      status: getGameStatus(nextFen),
    };
  } catch {
    return {
      isOk: false,
      error: `Move ${san} is not legal in this position.`,
    };
  }
}

export function evaluateMaterialBalance(fen: string): number {
  const game = createChessInstance(fen);
  const board = game.board();
  let score = 0;

  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      const value = PIECE_VALUES[cell.type as PieceType];
      score += cell.color === "w" ? value : -value;
    }
  }

  return score;
}

export function getSquareCoords(square: ChessSquare): { file: number; rank: number } {
  return {
    file: square.charCodeAt(0) - 97,
    rank: Number(square[1]) - 1,
  };
}
