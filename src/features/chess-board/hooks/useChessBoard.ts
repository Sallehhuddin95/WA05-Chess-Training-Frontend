"use client";

import { useState } from "react";
import { z } from "zod";
import {
  STANDARD_START_FEN,
  applyMove,
  getGameStatus,
  validateFen,
} from "../services/chess-engine";
import type {
  BoardOrientation,
  ChessSquare,
  MoveFeedback,
  MoveRecord,
  PromotionPiece,
  SquareHighlightMap,
} from "../types/board";

const fenInputSchema = z
  .string()
  .trim()
  .min(1, "Enter a FEN string before loading a position.")
  .refine((value) => validateFen(value).isValid, {
    message: "Invalid FEN position. Check piece placement and turn fields.",
  });

export function useChessBoard(initialFen: string = STANDARD_START_FEN) {
  const [startFen, setStartFen] = useState(initialFen);
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [currentPly, setCurrentPly] = useState(0);
  const [orientation, setOrientation] = useState<BoardOrientation>("white");
  const [shouldShowCoordinates, setShouldShowCoordinates] = useState(true);
  const [fenError, setFenError] = useState<string | null>(null);
  const [squareHighlights, setSquareHighlights] = useState<SquareHighlightMap>(
    {},
  );
  const [isShaking, setIsShaking] = useState(false);
  const [feedback, setFeedback] = useState<MoveFeedback>({
    status: "idle",
    title: "Ready to play",
    detail:
      "Select or drag any piece to see legal moves. Step through move history or load a FEN position.",
  });

  const activeMove = currentPly > 0 ? moves[currentPly - 1] : undefined;
  const currentFen = activeMove ? activeMove.fenAfter : startFen;
  const status = getGameStatus(currentFen);
  const isAtLatest = currentPly === moves.length;

  const handleMoveAttempt = (
    from: ChessSquare,
    to: ChessSquare,
    promotion?: PromotionPiece,
  ): void => {
    const baseMoves = isAtLatest ? moves : moves.slice(0, currentPly);
    const result = applyMove(currentFen, { from, to, promotion });

    if (!result.isOk) {
      setIsShaking(true);
      setSquareHighlights({ [from]: "blunder", [to]: "blunder" });
      setFeedback({
        status: "blunder",
        title: "Illegal move",
        detail: result.error,
      });
      setTimeout(() => setIsShaking(false), 320);
      return;
    }

    const nextMove: MoveRecord = {
      ...result.move,
      ply: baseMoves.length + 1,
    };

    const nextMoves = [...baseMoves, nextMove];
    setMoves(nextMoves);
    setCurrentPly(nextMoves.length);
    setSquareHighlights({ [nextMove.to]: "correct" });

    if (result.status.isCheckmate) {
      setFeedback({
        status: "complete",
        title: "Checkmate",
        detail: result.status.reason ?? `${nextMove.san} delivers checkmate.`,
      });
    } else if (result.status.isDraw) {
      setFeedback({
        status: "info",
        title: "Game drawn",
        detail: result.status.reason ?? "The game ended in a draw.",
      });
    } else if (result.status.isCheck) {
      setFeedback({
        status: "info",
        title: `${nextMove.san} (Check)`,
        detail: result.status.reason ?? "The king is in check.",
      });
    } else {
      setFeedback({
        status: "correct",
        title: `Played ${nextMove.san}`,
        detail: `${result.status.turn === "w" ? "White" : "Black"} to move next.`,
      });
    }
  };

  const handleGoToPly = (ply: number): void => {
    const bounded = Math.max(0, Math.min(moves.length, ply));
    setCurrentPly(bounded);
    setSquareHighlights({});
    if (bounded === 0) {
      setFeedback({
        status: "idle",
        title: "Starting position",
        detail: "Use the arrows or click any move in history to step forward.",
      });
    } else {
      const targetMove = moves[bounded - 1];
      if (targetMove) {
        setFeedback({
          status: "info",
          title: `Reviewing ply ${bounded}: ${targetMove.san}`,
          detail:
            bounded < moves.length
              ? "Playing a new move from here will branch from this position."
              : "At the latest move.",
        });
      }
    }
  };

  const handleFlipOrientation = (): void => {
    setOrientation((prev) => (prev === "white" ? "black" : "white"));
  };

  const handleReset = (): void => {
    setStartFen(STANDARD_START_FEN);
    setMoves([]);
    setCurrentPly(0);
    setFenError(null);
    setSquareHighlights({});
    setFeedback({
      status: "idle",
      title: "Board reset",
      detail: "White to move from the standard starting position.",
    });
  };

  const handleLoadFen = (rawFen: string): boolean => {
    const parsed = fenInputSchema.safeParse(rawFen);
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Invalid FEN position.";
      setFenError(message);
      setFeedback({
        status: "blunder",
        title: "Could not load FEN",
        detail: message,
      });
      return false;
    }

    setStartFen(parsed.data);
    setMoves([]);
    setCurrentPly(0);
    setFenError(null);
    setSquareHighlights({});
    const loadedStatus = getGameStatus(parsed.data);
    setFeedback({
      status: "info",
      title: "Position loaded",
      detail: `${loadedStatus.turn === "w" ? "White" : "Black"} to move.`,
    });
    return true;
  };

  return {
    currentFen,
    moves,
    currentPly,
    orientation,
    shouldShowCoordinates,
    status,
    feedback,
    fenError,
    squareHighlights,
    isShaking,
    lastMove: activeMove
      ? { from: activeMove.from, to: activeMove.to }
      : null,
    setShouldShowCoordinates,
    handleMoveAttempt,
    handleGoToPly,
    handleFlipOrientation,
    handleReset,
    handleLoadFen,
  };
}
