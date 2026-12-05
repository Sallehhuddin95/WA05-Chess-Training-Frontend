"use client";

import { useState, type DragEvent } from "react";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import { BOARD_THEME_MAP } from "@/lib/board-theme-catalog";
import { cn } from "@/lib/cn";
import {
  getGameStatus,
  getKingSquareInCheck,
  getLegalTargetsFromSquare,
  getOrientedSquares,
  getPieceMap,
  getSquareColor,
  isPromotionMove,
} from "../services/chess-engine";
import { ChessPieceIcon } from "./ChessPieceIcon";
import { PromotionDialog } from "./PromotionDialog";
import type {
  BoardHint,
  BoardOrientation,
  BoardPiece,
  ChessSquare,
  PieceColor,
  PromotionPiece,
  SquareHighlightMap,
} from "../types/board";

const PIECE_NAMES: Record<BoardPiece["type"], string> = {
  p: "Pawn",
  n: "Knight",
  b: "Bishop",
  r: "Rook",
  q: "Queen",
  k: "King",
};

function getSquareCenterPercent(
  square: ChessSquare,
  orientation: BoardOrientation,
): { x: number; y: number } {
  const fileIndex = square.charCodeAt(0) - 97;
  const rankIndex = Number(square[1]) - 1;

  const col = orientation === "white" ? fileIndex : 7 - fileIndex;
  const row = orientation === "white" ? 7 - rankIndex : rankIndex;

  return {
    x: col * 12.5 + 6.25,
    y: row * 12.5 + 6.25,
  };
}

export interface ChessBoardProps {
  fen: string;
  orientation?: BoardOrientation;
  isInteractive?: boolean;
  allowedMoverColor?: PieceColor | null;
  shouldShowCoordinates?: boolean;
  shouldShowPieces?: boolean;
  lastMove?: { from: ChessSquare; to: ChessSquare } | null;
  hint?: BoardHint | null;
  squareHighlights?: SquareHighlightMap;
  isShaking?: boolean;
  onMoveAttempt?: (
    from: ChessSquare,
    to: ChessSquare,
    promotion?: PromotionPiece,
  ) => void;
  onSquareClick?: (square: ChessSquare) => void;
  className?: string;
}

export function ChessBoard({
  fen,
  orientation = "white",
  isInteractive = true,
  allowedMoverColor = null,
  shouldShowCoordinates = true,
  shouldShowPieces = true,
  lastMove = null,
  hint = null,
  squareHighlights = {},
  isShaking = false,
  onMoveAttempt,
  onSquareClick,
  className,
}: ChessBoardProps) {
  const boardTheme = useAppUiStore((state) => state.boardTheme);
  const palette = BOARD_THEME_MAP[boardTheme];

  const [selectedSquare, setSelectedSquare] = useState<ChessSquare | null>(null);
  const [dragOriginSquare, setDragOriginSquare] = useState<ChessSquare | null>(
    null,
  );
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: ChessSquare;
    to: ChessSquare;
    color: PieceColor;
  } | null>(null);

  const squares = getOrientedSquares(orientation);
  const pieceMap = getPieceMap(fen);
  const status = getGameStatus(fen);
  const checkedKingSquare = getKingSquareInCheck(fen);

  const activeSelection =
    selectedSquare &&
    pieceMap[selectedSquare] &&
    pieceMap[selectedSquare]?.color === status.turn
      ? selectedSquare
      : null;

  const legalTargets =
    isInteractive && activeSelection
      ? getLegalTargetsFromSquare(fen, activeSelection)
      : [];

  const legalTargetMap = new Map(
    legalTargets.map((target) => [target.to, target]),
  );

  const canMovePiece = (piece: BoardPiece | undefined): boolean => {
    if (!isInteractive || !piece) {
      return false;
    }
    if (piece.color !== status.turn) {
      return false;
    }
    if (allowedMoverColor && piece.color !== allowedMoverColor) {
      return false;
    }
    return true;
  };

  const triggerMove = (from: ChessSquare, to: ChessSquare): void => {
    if (!onMoveAttempt) {
      return;
    }

    const piece = pieceMap[from];
    if (!piece) {
      return;
    }

    if (isPromotionMove(fen, from, to)) {
      setPendingPromotion({ from, to, color: piece.color });
      setSelectedSquare(null);
      return;
    }

    setSelectedSquare(null);
    onMoveAttempt(from, to);
  };

  const handleSquarePress = (square: ChessSquare): void => {
    if (onSquareClick) {
      onSquareClick(square);
      return;
    }

    if (!isInteractive) {
      return;
    }

    const clickedPiece = pieceMap[square];

    if (activeSelection) {
      if (square === activeSelection) {
        setSelectedSquare(null);
        return;
      }

      if (legalTargetMap.has(square)) {
        triggerMove(activeSelection, square);
        return;
      }

      if (canMovePiece(clickedPiece)) {
        setSelectedSquare(square);
        return;
      }

      setSelectedSquare(null);
      return;
    }

    if (canMovePiece(clickedPiece)) {
      setSelectedSquare(square);
    }
  };

  const handleDragStart = (
    event: DragEvent<HTMLButtonElement>,
    square: ChessSquare,
  ): void => {
    const piece = pieceMap[square];
    if (!canMovePiece(piece)) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("text/plain", square);
    event.dataTransfer.effectAllowed = "move";
    setDragOriginSquare(square);
    setSelectedSquare(square);
  };

  const handleDragOver = (event: DragEvent<HTMLButtonElement>): void => {
    if (!isInteractive) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (
    event: DragEvent<HTMLButtonElement>,
    targetSquare: ChessSquare,
  ): void => {
    event.preventDefault();
    const fromSquare =
      (event.dataTransfer.getData("text/plain") as ChessSquare) ||
      dragOriginSquare;
    setDragOriginSquare(null);

    if (!fromSquare || fromSquare === targetSquare) {
      return;
    }

    const validTargets = getLegalTargetsFromSquare(fen, fromSquare);
    if (validTargets.some((target) => target.to === targetSquare)) {
      triggerMove(fromSquare, targetSquare);
    }
  };

  const handlePromotionSelect = (promotion: PromotionPiece): void => {
    if (!pendingPromotion) {
      return;
    }
    const { from, to } = pendingPromotion;
    setPendingPromotion(null);
    onMoveAttempt?.(from, to, promotion);
  };

  const hintArrow = hint
    ? {
        from: getSquareCenterPercent(hint.from, orientation),
        to: getSquareCenterPercent(hint.to, orientation),
      }
    : null;

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[540px] select-none",
        isShaking && "animate-board-shake",
        className,
      )}
    >
      <div
        data-testid="chess-board"
        data-orientation={orientation}
        data-board-theme={boardTheme}
        data-coordinates-visible={String(shouldShowCoordinates)}
        role="grid"
        aria-label={`Chessboard from ${orientation} perspective`}
        className="relative grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-xl border-2 border-stone-800/20 shadow-md"
      >
        {squares.map((square, index) => {
          const row = Math.floor(index / 8);
          const col = index % 8;
          const piece = shouldShowPieces ? pieceMap[square] : undefined;
          const isLight = getSquareColor(square) === "light";
          const isSelected = activeSelection === square;
          const legalTarget = legalTargetMap.get(square);
          const isLastMoveSquare =
            lastMove?.from === square || lastMove?.to === square;
          const isHintSquare = hint?.from === square || hint?.to === square;
          const isCheckedKing = checkedKingSquare === square;
          const customTone = squareHighlights[square];
          const showRankLabel = shouldShowCoordinates && col === 0;
          const showFileLabel = shouldShowCoordinates && row === 7;
          const isMovable = canMovePiece(piece);

          const pieceLabel = piece
            ? `${piece.color === "w" ? "White" : "Black"} ${PIECE_NAMES[piece.type]}`
            : "empty";

          return (
            <button
              key={square}
              type="button"
              data-testid={`square-${square}`}
              data-square={square}
              data-legal-target={legalTarget ? "true" : undefined}
              data-last-move={isLastMoveSquare ? "true" : undefined}
              data-hint={isHintSquare ? "true" : undefined}
              data-highlight={customTone}
              aria-label={`Square ${square}, ${pieceLabel}`}
              draggable={isMovable && !onSquareClick}
              onClick={() => handleSquarePress(square)}
              onDragStart={(event) => handleDragStart(event, square)}
              onDragOver={handleDragOver}
              onDrop={(event) => handleDrop(event, square)}
              onDragEnd={() => setDragOriginSquare(null)}
              className={cn(
                "relative flex h-full w-full items-center justify-center p-0.5 transition-colors focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600",
                isLight ? palette.lightClass : palette.darkClass,
                (isInteractive || Boolean(onSquareClick)) && "cursor-pointer",
              )}
            >
              {isLastMoveSquare ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-amber-400/40"
                />
              ) : null}

              {isSelected ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-emerald-500/40 ring-2 ring-inset ring-emerald-700"
                />
              ) : null}

              {isHintSquare ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-amber-400/50 ring-2 ring-inset ring-amber-600"
                />
              ) : null}

              {customTone === "correct" ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-emerald-500/50 ring-2 ring-inset ring-emerald-700"
                />
              ) : null}

              {customTone === "blunder" ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-rose-500/55 ring-2 ring-inset ring-rose-700"
                />
              ) : null}

              {customTone === "target" ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-sky-500/40 ring-2 ring-inset ring-sky-700"
                />
              ) : null}

              {isCheckedKing ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(225,29,72,0.8)_0%,rgba(225,29,72,0.2)_72%,transparent_100%)]"
                />
              ) : null}

              {showRankLabel ? (
                <span
                  data-testid="rank-label"
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute left-1 top-0.5 z-10 text-[10px] font-bold leading-none sm:text-xs",
                    isLight ? palette.lightLabelClass : palette.darkLabelClass,
                  )}
                >
                  {square[1]}
                </span>
              ) : null}

              {showFileLabel ? (
                <span
                  data-testid="file-label"
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-0.5 right-1 z-10 text-[10px] font-bold leading-none sm:text-xs",
                    isLight ? palette.lightLabelClass : palette.darkLabelClass,
                  )}
                >
                  {square[0]}
                </span>
              ) : null}

              {piece ? (
                <ChessPieceIcon
                  piece={piece}
                  className="relative z-10 h-[86%] w-[86%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]"
                />
              ) : null}

              {legalTarget && !legalTarget.isCapture ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20 h-[28%] w-[28%] rounded-full bg-stone-900/25"
                />
              ) : null}

              {legalTarget && legalTarget.isCapture ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 z-20 rounded-full border-[5px] border-stone-900/30"
                />
              ) : null}
            </button>
          );
        })}

        {hintArrow ? (
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          >
            <defs>
              <marker
                id="hint-arrowhead"
                markerWidth="4"
                markerHeight="4"
                refX="2.5"
                refY="2"
                orient="auto"
              >
                <polygon points="0 0, 4 2, 0 4" fill="rgba(217, 119, 6, 0.9)" />
              </marker>
            </defs>
            <line
              x1={hintArrow.from.x}
              y1={hintArrow.from.y}
              x2={hintArrow.to.x}
              y2={hintArrow.to.y}
              stroke="rgba(217, 119, 6, 0.85)"
              strokeWidth="2.4"
              strokeLinecap="round"
              markerEnd="url(#hint-arrowhead)"
            />
          </svg>
        ) : null}
      </div>

      <PromotionDialog
        isOpen={Boolean(pendingPromotion)}
        color={pendingPromotion?.color ?? "w"}
        onSelect={handlePromotionSelect}
        onCancel={() => setPendingPromotion(null)}
      />
    </div>
  );
}
