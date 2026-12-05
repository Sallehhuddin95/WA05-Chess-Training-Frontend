"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  STANDARD_START_FEN,
  type BoardHint,
  type BoardOrientation,
  type ChessSquare,
  type MoveFeedback,
  type MoveRecord,
  type PromotionPiece,
  type SquareHighlightMap,
} from "@/features/chess-board";
import { useTrainingProgress } from "@/features/progress";
import { calculateAccuracy } from "@/utils/calculate-accuracy";
import {
  countPlayerMovesInOpening,
  evaluateOpeningPlayerMove,
  executeOpponentOpeningMove,
  getExpectedOpeningMove,
  getPlayerColorForOpening,
  isPlayerTurnInOpening,
} from "../services/opening-drill-engine";
import { OPENINGS_CATALOG, getOpeningById } from "../services/openings-catalog";
import type { OpeningLine, OpeningSideFilter } from "../types/opening";

const OPPONENT_REPLY_DELAY_MS = 320;

export function useOpeningTrainer(initialOpeningId?: string) {
  const { progress, recordOpeningResult } = useTrainingProgress();

  const defaultOpening = OPENINGS_CATALOG[0];
  if (!defaultOpening) {
    throw new Error("Openings catalog cannot be empty.");
  }

  const startingOpening =
    (initialOpeningId ? getOpeningById(initialOpeningId) : undefined) ??
    defaultOpening;

  const [selectedOpening, setSelectedOpening] =
    useState<OpeningLine>(startingOpening);
  const [sideFilter, setSideFilter] = useState<OpeningSideFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [playedMoves, setPlayedMoves] = useState<MoveRecord[]>([]);
  const [viewPly, setViewPly] = useState(0);
  const [orientation, setOrientation] = useState<BoardOrientation>(
    startingOpening.side,
  );
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState<BoardHint | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [squareHighlights, setSquareHighlights] = useState<SquareHighlightMap>(
    {},
  );
  const [isShaking, setIsShaking] = useState(false);
  const [latestCoachingNote, setLatestCoachingNote] = useState<string>(
    startingOpening.summary,
  );
  const [feedback, setFeedback] = useState<MoveFeedback>({
    status: "idle",
    title: `Drill: ${startingOpening.name}`,
    detail:
      startingOpening.side === "white"
        ? "Play White's opening move to begin the main line."
        : "Waiting for White's opening move...",
  });

  const opponentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSavedCompletionRef = useRef(false);

  const livePly = playedMoves.length;
  const liveFen =
    livePly > 0
      ? (playedMoves[livePly - 1]?.fenAfter ?? STANDARD_START_FEN)
      : STANDARD_START_FEN;

  const viewedMove = viewPly > 0 ? playedMoves[viewPly - 1] : undefined;
  const displayFen = viewedMove ? viewedMove.fenAfter : STANDARD_START_FEN;
  const isReviewingHistory = viewPly < livePly;

  const isPlayerTurn =
    !isCompleted && isPlayerTurnInOpening(selectedOpening, livePly);
  const playerColor = getPlayerColorForOpening(selectedOpening);
  const totalPlayerMoves = countPlayerMovesInOpening(selectedOpening);
  const completedPlayerMoves = playedMoves.filter(
    (move) => move.color === playerColor,
  ).length;
  const accuracy = calculateAccuracy(
    completedPlayerMoves,
    completedPlayerMoves + mistakes,
  );

  const clearOpponentTimer = useCallback(() => {
    if (opponentTimerRef.current) {
      clearTimeout(opponentTimerRef.current);
      opponentTimerRef.current = null;
    }
  }, []);

  const markLineComplete = useCallback(
    (opening: OpeningLine, finalMistakes: number, finalHints: number) => {
      setIsCompleted(true);
      setActiveHint(null);
      const totalMoves = countPlayerMovesInOpening(opening);
      const finalAccuracy = calculateAccuracy(
        totalMoves,
        totalMoves + finalMistakes,
      );
      const isMasteredRun = finalAccuracy >= 85 && finalHints === 0;

      setFeedback({
        status: "complete",
        title: `${opening.name} complete`,
        detail: isMasteredRun
          ? `Line mastered at ${finalAccuracy}% accuracy with zero hints.`
          : `Finished at ${finalAccuracy}% accuracy (${finalMistakes} mistakes, ${finalHints} hints). Replay cleanly to earn Mastered status.`,
      });

      if (!hasSavedCompletionRef.current) {
        hasSavedCompletionRef.current = true;
        void recordOpeningResult({
          openingId: opening.id,
          title: opening.name,
          totalPlayerMoves: totalMoves,
          mistakes: finalMistakes,
          hintsUsed: finalHints,
          isCompleted: true,
        });
      }
    },
    [recordOpeningResult],
  );

  // Automatically execute the opponent's scripted main-line move when it is their turn
  useEffect(() => {
    if (isCompleted) {
      return;
    }
    if (livePly >= selectedOpening.moves.length) {
      return;
    }
    if (isPlayerTurnInOpening(selectedOpening, livePly)) {
      return;
    }

    clearOpponentTimer();
    opponentTimerRef.current = setTimeout(() => {
      const reply = executeOpponentOpeningMove(
        selectedOpening,
        liveFen,
        livePly,
      );
      if (!reply.isOk) {
        return;
      }

      setPlayedMoves((prev) => {
        const nextMoves = [...prev, reply.move];
        setViewPly(nextMoves.length);
        return nextMoves;
      });
      setLatestCoachingNote(reply.coachingNote);
      setSquareHighlights({});

      if (reply.isLineComplete) {
        markLineComplete(selectedOpening, mistakes, hintsUsed);
      } else {
        setFeedback({
          status: "info",
          title: `Opponent played ${reply.move.san}`,
          detail: `Your turn as ${selectedOpening.side === "white" ? "White" : "Black"}. Find the main-line response.`,
        });
      }
    }, OPPONENT_REPLY_DELAY_MS);

    return clearOpponentTimer;
  }, [
    clearOpponentTimer,
    hintsUsed,
    isCompleted,
    liveFen,
    livePly,
    markLineComplete,
    mistakes,
    selectedOpening,
  ]);

  const startOpeningDrill = useCallback(
    (opening: OpeningLine) => {
      clearOpponentTimer();
      hasSavedCompletionRef.current = false;
      setSelectedOpening(opening);
      setPlayedMoves([]);
      setViewPly(0);
      setOrientation(opening.side);
      setMistakes(0);
      setHintsUsed(0);
      setActiveHint(null);
      setIsCompleted(false);
      setSquareHighlights({});
      setLatestCoachingNote(opening.summary);
      setFeedback({
        status: "idle",
        title: `Drill: ${opening.name}`,
        detail:
          opening.side === "white"
            ? "Play White's opening move to begin the main line."
            : "Opponent will play White's opening move automatically.",
      });
    },
    [clearOpponentTimer],
  );

  const handleRestartLine = (): void => {
    startOpeningDrill(selectedOpening);
  };

  const handleMoveAttempt = (
    from: ChessSquare,
    to: ChessSquare,
    promotion?: PromotionPiece,
  ): void => {
    if (isCompleted || !isPlayerTurn || isReviewingHistory) {
      return;
    }

    const evaluation = evaluateOpeningPlayerMove(
      selectedOpening,
      liveFen,
      livePly,
      { from, to, promotion },
    );

    if (evaluation.outcome === "illegal") {
      setFeedback({
        status: "blunder",
        title: "Illegal move",
        detail: evaluation.detail,
      });
      return;
    }

    if (evaluation.outcome === "mistake") {
      setMistakes((prev) => prev + 1);
      setIsShaking(true);
      setSquareHighlights({ [from]: "blunder", [to]: "blunder" });
      setFeedback({
        status: "blunder",
        title: `Off-line move: ${evaluation.playedSan}`,
        detail: evaluation.detail,
      });
      setTimeout(() => setIsShaking(false), 320);
      return;
    }

    const nextMoves = [...playedMoves, evaluation.move];
    setPlayedMoves(nextMoves);
    setViewPly(nextMoves.length);
    setActiveHint(null);
    setSquareHighlights({ [evaluation.move.to]: "correct" });
    setLatestCoachingNote(evaluation.coachingNote);

    if (evaluation.isLineComplete) {
      markLineComplete(selectedOpening, mistakes, hintsUsed);
    } else {
      setFeedback({
        status: "correct",
        title: `Correct: ${evaluation.move.san}`,
        detail: evaluation.coachingNote,
      });
    }
  };

  const handleRequestHint = (): void => {
    if (isCompleted || !isPlayerTurn) {
      return;
    }

    if (isReviewingHistory) {
      setViewPly(livePly);
    }

    const expected = getExpectedOpeningMove(selectedOpening, liveFen, livePly);
    if (!expected) {
      return;
    }

    if (!activeHint) {
      setHintsUsed((prev) => prev + 1);
    }

    setActiveHint({
      from: expected.from,
      to: expected.to,
      message: expected.coachingNote,
    });
    setFeedback({
      status: "info",
      title: `Hint: move from ${expected.from} to ${expected.to} (${expected.san})`,
      detail: expected.coachingNote,
    });
  };

  const handleGoToPly = (ply: number): void => {
    const bounded = Math.max(0, Math.min(livePly, ply));
    setViewPly(bounded);
    setSquareHighlights({});
  };

  const handleFlipOrientation = (): void => {
    setOrientation((prev) => (prev === "white" ? "black" : "white"));
  };

  const filteredOpenings = OPENINGS_CATALOG.filter((opening) => {
    if (sideFilter !== "all" && opening.side !== sideFilter) {
      return false;
    }
    const query = searchQuery.trim().toLowerCase();
    if (query.length === 0) {
      return true;
    }
    return (
      opening.name.toLowerCase().includes(query) ||
      opening.eco.toLowerCase().includes(query) ||
      opening.summary.toLowerCase().includes(query)
    );
  });

  const handleNextOpening = (): void => {
    const currentIndex = OPENINGS_CATALOG.findIndex(
      (item) => item.id === selectedOpening.id,
    );
    const nextOpening =
      OPENINGS_CATALOG[(currentIndex + 1) % OPENINGS_CATALOG.length] ??
      defaultOpening;
    startOpeningDrill(nextOpening);
  };

  return {
    openings: OPENINGS_CATALOG,
    filteredOpenings,
    selectedOpening,
    openingProgressMap: progress.openingProgress,
    sideFilter,
    searchQuery,
    displayFen,
    playedMoves,
    viewPly,
    livePly,
    isReviewingHistory,
    orientation,
    playerColor,
    isPlayerTurn,
    isCompleted,
    mistakes,
    hintsUsed,
    activeHint,
    squareHighlights,
    isShaking,
    latestCoachingNote,
    feedback,
    totalPlayerMoves,
    completedPlayerMoves,
    accuracy,
    lastMove: viewedMove
      ? { from: viewedMove.from, to: viewedMove.to }
      : null,
    setSideFilter,
    setSearchQuery,
    startOpeningDrill,
    handleRestartLine,
    handleNextOpening,
    handleMoveAttempt,
    handleRequestHint,
    handleGoToPly,
    handleFlipOrientation,
  };
}
