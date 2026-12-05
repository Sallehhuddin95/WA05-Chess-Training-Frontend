export { ChessBoard } from "./components/ChessBoard";
export type { ChessBoardProps } from "./components/ChessBoard";
export { ChessPieceIcon } from "./components/ChessPieceIcon";
export { MoveFeedbackBanner } from "./components/MoveFeedbackBanner";
export { MoveHistoryControls } from "./components/MoveHistoryControls";
export { PracticeBoardView } from "./components/PracticeBoardView";
export { useChessBoard } from "./hooks/useChessBoard";
export {
  ALL_SQUARES,
  CHESS_FILES,
  CHESS_RANKS,
  STANDARD_START_FEN,
  applyMove,
  applySanMove,
  evaluateMaterialBalance,
  getAllLegalMoves,
  getGameStatus,
  getKingSquareInCheck,
  getLegalTargetsFromSquare,
  getOrientedSquares,
  getPieceAt,
  getPieceMap,
  getSquareColor,
  getSquareCoords,
  isPromotionMove,
  isValidSquare,
  validateFen,
} from "./services/chess-engine";
export type {
  ApplyMoveResult,
} from "./services/chess-engine";
export type {
  BoardHint,
  BoardOrientation,
  BoardPiece,
  ChessFile,
  ChessRank,
  ChessSquare,
  GameStatus,
  LegalMoveDescriptor,
  LegalTarget,
  MoveFeedback,
  MoveFeedbackStatus,
  MoveRecord,
  PieceColor,
  PieceType,
  PromotionPiece,
  SquareHighlightMap,
  SquareHighlightTone,
} from "./types/board";
