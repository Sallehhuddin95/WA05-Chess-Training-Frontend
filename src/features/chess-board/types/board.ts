export type PieceColor = "w" | "b";
export type BoardOrientation = "white" | "black";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
export type PromotionPiece = "q" | "r" | "b" | "n";

export type ChessFile = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
export type ChessRank = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
export type ChessSquare = `${ChessFile}${ChessRank}`;

export interface BoardPiece {
  type: PieceType;
  color: PieceColor;
}

export interface MoveRecord {
  ply: number;
  san: string;
  from: ChessSquare;
  to: ChessSquare;
  color: PieceColor;
  piece: PieceType;
  captured?: PieceType;
  promotion?: PromotionPiece;
  fenAfter: string;
}

export interface LegalTarget {
  to: ChessSquare;
  isCapture: boolean;
  isPromotion: boolean;
}

export interface LegalMoveDescriptor {
  from: ChessSquare;
  to: ChessSquare;
  san: string;
  promotion?: PromotionPiece;
  isCapture: boolean;
}

export interface GameStatus {
  turn: PieceColor;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  winner: PieceColor | null;
  reason: string | null;
}

export type MoveFeedbackStatus =
  | "idle"
  | "correct"
  | "blunder"
  | "info"
  | "complete";

export interface MoveFeedback {
  status: MoveFeedbackStatus;
  title: string;
  detail: string;
  highlightSquares?: ChessSquare[];
}

export interface BoardHint {
  from: ChessSquare;
  to: ChessSquare;
  message?: string;
}

export type SquareHighlightTone = "correct" | "blunder" | "target" | "hint";

export interface SquareHighlightMap {
  [square: string]: SquareHighlightTone | undefined;
}
