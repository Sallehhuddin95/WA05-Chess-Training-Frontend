"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyMove,
  evaluateMaterialBalance,
  getGameStatus,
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
  executeGuidedOpponentMove,
  getExpectedGuidedEndgameMove,
  getPlayerColorForEndgame,
  isFreePlayEndgameWon,
  isPlayerTurnInGuidedEndgame,
  pickBestEndgameMove,
} from "../services/endgame-engine";
import { ENDGAMES_CATALOG, getEndgameById } from "../services/endgames-catalog";
import type { EndgameCategory, EndgameDrill } from "../types/endgame";

const OPPONENT_DELAY_MS = 340;

export type EndgameCategoryFilter = "All" | EndgameCategory;

export function useEndgameTrainer(initialEndgameId?: string) {
  const { progress, recordEndgameResult } = useTrainingProgress();

  const defaultEndgame = ENDGAMES_CATALOG[0];
  if (!defaultEndgame) {
    throw new Error("Endgames catalog cannot be empty.");
  }

  const startingDrill =
    (initialEndgameId ? getEndgameById(initialEndgameId) : undefined) ??
    defaultEndgame;

  const [selectedDrill, setSelectedDrill] = useState<EndgameDrill>(startingDrill);
  const [categoryFilter, setCategoryFilter] =
    useState<EndgameCategoryFilter>("All");
  const [playedMoves, setPlayedMoves] = useState<MoveRecord[]>([]);
  const [viewPly, setViewPly] = useState(0);
  const [orientation, setOrientation] = useState<BoardOrientation>(
    startingDrill.playerSide,
  );
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState<BoardHint | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFailedDraw, setIsFailedDraw] = useState(false);
  const [squareHighlights, setSquareHighlights] = useState<SquareHighlightMap>(
    {},
  );
  const [isShaking, setIsShaking] = useState(false);
  const [latestNote, setLatestNote] = useState(startingDrill.objectiveSummary);
  const [feedback, setFeedback] = useState<MoveFeedback>({
    status: "idle",
    title: startingDrill.title,
    detail: startingDrill.objectiveSummary,
  });

  const opponentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSavedCompletionRef = useRef(false);

  const livePly = playedMoves.length;
  const liveFen =
    livePly > 0
      ? (playedMoves[livePly - 1]?.fenAfter ?? selectedDrill.fen)
      : selectedDrill.fen;

  const viewedMove = viewPly > 0 ? playedMoves[viewPly - 1] : undefined;
  const displayFen = viewedMove ? viewedMove.fenAfter : selectedDrill.fen;
  const isReviewingHistory = viewPly < livePly;

  const playerColor = getPlayerColorForEndgame(selectedDrill);
  const liveStatus = getGameStatus(liveFen);
  const isPlayerTurn =
    !isCompleted &&
    !isFailedDraw &&
    liveStatus.turn === playerColor &&
    (selectedDrill.mode === "free-play" ||
      livePly < (selectedDrill.guidedLine?.length ?? 0));

  const playerMovesPlayed = playedMoves.filter(
    (move) => move.color === playerColor,
  ).length;
  const accuracy = calculateAccuracy(
    playerMovesPlayed,
    playerMovesPlayed + mistakes,
  );

  const clearOpponentTimer = useCallback(() => {
    if (opponentTimerRef.current) {
      clearTimeout(opponentTimerRef.current);
      opponentTimerRef.current = null;
    }
  }, []);

  const completeDrill = useCallback(
    (
      drill: EndgameDrill,
      movesCount: number,
      finalMistakes: number,
      finalHints: number,
      summary: string,
    ) => {
      setIsCompleted(true);
      setActiveHint(null);
      setFeedback({
        status: "complete",
        title: `${drill.title} complete`,
        detail: summary,
      });

      if (!hasSavedCompletionRef.current) {
        hasSavedCompletionRef.current = true;
        void recordEndgameResult({
          endgameId: drill.id,
          title: drill.title,
          movesPlayed: Math.max(1, movesCount),
          mistakes: finalMistakes,
          hintsUsed: finalHints,
          isCompleted: true,
        });
      }
    },
    [recordEndgameResult],
  );

  // Automatic opponent reply (minimax defender for free-play, scripted line for guided-line)
  useEffect(() => {
    if (isCompleted || isFailedDraw) {
      return;
    }

    const status = getGameStatus(liveFen);
    if (status.isGameOver || status.turn === playerColor) {
      return;
    }

    clearOpponentTimer();
    opponentTimerRef.current = setTimeout(() => {
      if (selectedDrill.mode === "guided-line") {
        const reply = executeGuidedOpponentMove(selectedDrill, liveFen, livePly);
        if (!reply.isOk) {
          return;
        }
        setPlayedMoves((prev) => {
          const next = [...prev, reply.move];
          setViewPly(next.length);
          return next;
        });
        setLatestNote(reply.coachingNote);
        setSquareHighlights({});

        if (reply.isComplete) {
          completeDrill(
            selectedDrill,
            playerMovesPlayed,
            mistakes,
            hintsUsed,
            reply.coachingNote,
          );
        } else {
          setFeedback({
            status: "info",
            title: `Opponent played ${reply.move.san}`,
            detail: reply.coachingNote,
          });
        }
        return;
      }

      // Free-play minimax defender
      const beforeMaterial =
        playerColor === "w"
          ? evaluateMaterialBalance(liveFen)
          : -evaluateMaterialBalance(liveFen);
      const bestReply = pickBestEndgameMove(liveFen, playerColor, 2);
      if (!bestReply) {
        return;
      }
      const applied = applyMove(liveFen, bestReply);
      if (!applied.isOk) {
        return;
      }

      const replyRecord: MoveRecord = {
        ...applied.move,
        ply: livePly + 1,
      };
      setPlayedMoves((prev) => {
        const next = [...prev, replyRecord];
        setViewPly(next.length);
        return next;
      });

      const afterMaterial =
        playerColor === "w"
          ? evaluateMaterialBalance(applied.fen)
          : -evaluateMaterialBalance(applied.fen);

      if (applied.status.isDraw || applied.status.isStalemate) {
        setIsFailedDraw(true);
        setMistakes((prev) => prev + 1);
        setIsShaking(true);
        setSquareHighlights({ [replyRecord.to]: "blunder" });
        setFeedback({
          status: "blunder",
          title: `Blunder: ${applied.status.reason ?? "Drawn position"}`,
          detail:
            "The opponent escaped with a draw. Use Undo or Restart to convert the win.",
        });
        setTimeout(() => setIsShaking(false), 320);
        return;
      }

      if (beforeMaterial - afterMaterial >= 100) {
        setMistakes((prev) => prev + 1);
        setIsShaking(true);
        setSquareHighlights({ [replyRecord.to]: "blunder" });
        setFeedback({
          status: "blunder",
          title: `Blunder: opponent captured on ${replyRecord.to} (${replyRecord.san})`,
          detail:
            "You lost key endgame material. Undo the last turn or restart to keep your advantage.",
        });
        setTimeout(() => setIsShaking(false), 320);
        return;
      }

      setSquareHighlights({});
      setFeedback({
        status: "info",
        title: `Opponent played ${replyRecord.san}`,
        detail: "Your turn. Keep shrinking the defense or press Hint for a suggestion.",
      });
    }, OPPONENT_DELAY_MS);

    return clearOpponentTimer;
  }, [
    clearOpponentTimer,
    completeDrill,
    hintsUsed,
    isCompleted,
    isFailedDraw,
    liveFen,
    livePly,
    mistakes,
    playerColor,
    playerMovesPlayed,
    selectedDrill,
  ]);

  const startEndgameDrill = useCallback(
    (drill: EndgameDrill) => {
      clearOpponentTimer();
      hasSavedCompletionRef.current = false;
      setSelectedDrill(drill);
      setPlayedMoves([]);
      setViewPly(0);
      setOrientation(drill.playerSide);
      setMistakes(0);
      setHintsUsed(0);
      setActiveHint(null);
      setIsCompleted(false);
      setIsFailedDraw(false);
      setSquareHighlights({});
      setLatestNote(drill.objectiveSummary);
      setFeedback({
        status: "idle",
        title: drill.title,
        detail: drill.objectiveSummary,
      });
    },
    [clearOpponentTimer],
  );

  const handleRestart = (): void => {
    startEndgameDrill(selectedDrill);
  };

  const handleUndoTurn = (): void => {
    clearOpponentTimer();
    if (playedMoves.length === 0) {
      return;
    }

    // Undo back to the player's previous turn
    let nextLength = playedMoves.length - 1;
    while (
      nextLength > 0 &&
      playedMoves[nextLength - 1]?.color === playerColor
    ) {
      nextLength -= 1;
    }

    const trimmed = playedMoves.slice(0, nextLength);
    setPlayedMoves(trimmed);
    setViewPly(trimmed.length);
    setIsFailedDraw(false);
    setIsCompleted(false);
    setActiveHint(null);
    setSquareHighlights({});
    setFeedback({
      status: "info",
      title: "Move undone",
      detail: "Try another move from this position.",
    });
  };

  const handleMoveAttempt = (
    from: ChessSquare,
    to: ChessSquare,
    promotion?: PromotionPiece,
  ): void => {
    if (isCompleted || isFailedDraw || !isPlayerTurn || isReviewingHistory) {
      return;
    }

    if (selectedDrill.mode === "guided-line") {
      if (!isPlayerTurnInGuidedEndgame(selectedDrill, liveFen)) {
        return;
      }

      const expected = getExpectedGuidedEndgameMove(
        selectedDrill,
        liveFen,
        livePly,
      );
      if (!expected) {
        return;
      }

      const attempted = applyMove(liveFen, { from, to, promotion });
      if (!attempted.isOk) {
        setFeedback({
          status: "blunder",
          title: "Illegal move",
          detail: attempted.error,
        });
        return;
      }

      if (attempted.move.san !== expected.san) {
        setMistakes((prev) => prev + 1);
        setIsShaking(true);
        setSquareHighlights({ [from]: "blunder", [to]: "blunder" });
        setFeedback({
          status: "blunder",
          title: `Inaccurate move: ${attempted.move.san}`,
          detail: `That misses the key ${selectedDrill.title} technique. Try again or use Hint.`,
        });
        setTimeout(() => setIsShaking(false), 320);
        return;
      }

      const nextRecord: MoveRecord = {
        ...attempted.move,
        ply: livePly + 1,
      };
      const nextMoves = [...playedMoves, nextRecord];
      setPlayedMoves(nextMoves);
      setViewPly(nextMoves.length);
      setActiveHint(null);
      setSquareHighlights({ [nextRecord.to]: "correct" });
      setLatestNote(expected.coachingNote);

      const lineLength = selectedDrill.guidedLine?.length ?? 0;
      if (nextMoves.length >= lineLength) {
        completeDrill(
          selectedDrill,
          playerMovesPlayed + 1,
          mistakes,
          hintsUsed,
          expected.coachingNote,
        );
      } else {
        setFeedback({
          status: "correct",
          title: `Correct: ${nextRecord.san}`,
          detail: expected.coachingNote,
        });
      }
      return;
    }

    // Free-play mode
    const applied = applyMove(liveFen, { from, to, promotion });
    if (!applied.isOk) {
      setFeedback({
        status: "blunder",
        title: "Illegal move",
        detail: applied.error,
      });
      return;
    }

    const nextRecord: MoveRecord = {
      ...applied.move,
      ply: livePly + 1,
    };
    const nextMoves = [...playedMoves, nextRecord];
    setPlayedMoves(nextMoves);
    setViewPly(nextMoves.length);
    setActiveHint(null);

    const winCheck = isFreePlayEndgameWon(selectedDrill, applied.fen);
    if (winCheck.isWon) {
      setSquareHighlights({ [nextRecord.to]: "correct" });
      completeDrill(
        selectedDrill,
        playerMovesPlayed + 1,
        mistakes,
        hintsUsed,
        winCheck.summary ?? "Objective achieved cleanly.",
      );
      return;
    }

    if (applied.status.isStalemate || applied.status.isDraw) {
      setIsFailedDraw(true);
      setMistakes((prev) => prev + 1);
      setIsShaking(true);
      setSquareHighlights({ [nextRecord.to]: "blunder" });
      setFeedback({
        status: "blunder",
        title: `Blunder: ${applied.status.reason ?? "Draw"}`,
        detail:
          "Stalemate or draw allowed! Use Undo turn or Restart to finish cleanly.",
      });
      setTimeout(() => setIsShaking(false), 320);
      return;
    }

    setSquareHighlights({ [nextRecord.to]: "correct" });
    setFeedback({
      status: "correct",
      title: `Played ${nextRecord.san}`,
      detail: applied.status.isCheck
        ? "Check! Waiting for the defender's response."
        : "Good move. Waiting for the defender's response.",
    });
  };

  const handleRequestHint = (): void => {
    if (isCompleted || isFailedDraw || !isPlayerTurn) {
      return;
    }

    if (isReviewingHistory) {
      setViewPly(livePly);
    }

    if (selectedDrill.mode === "guided-line") {
      const expected = getExpectedGuidedEndgameMove(
        selectedDrill,
        liveFen,
        livePly,
      );
      if (!expected) return;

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
        title: `Hint: ${expected.from} to ${expected.to} (${expected.san})`,
        detail: expected.coachingNote,
      });
      return;
    }

    const best = pickBestEndgameMove(liveFen, playerColor, 3);
    if (!best) return;

    if (!activeHint) {
      setHintsUsed((prev) => prev + 1);
    }
    setActiveHint({
      from: best.from,
      to: best.to,
    });
    setFeedback({
      status: "info",
      title: `Hint: consider ${best.san} (${best.from} to ${best.to})`,
      detail:
        selectedDrill.coachingTips[0] ??
        "Keep restricting the opponent's king and advancing your objective.",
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

  const handleNextEndgame = (): void => {
    const currentIndex = ENDGAMES_CATALOG.findIndex(
      (item) => item.id === selectedDrill.id,
    );
    const nextDrill =
      ENDGAMES_CATALOG[(currentIndex + 1) % ENDGAMES_CATALOG.length] ??
      defaultEndgame;
    startEndgameDrill(nextDrill);
  };

  const filteredEndgames = ENDGAMES_CATALOG.filter((drill) =>
    categoryFilter === "All" ? true : drill.category === categoryFilter,
  );

  return {
    endgames: ENDGAMES_CATALOG,
    filteredEndgames,
    selectedDrill,
    endgameProgressMap: progress.endgameProgress,
    categoryFilter,
    displayFen,
    playedMoves,
    viewPly,
    livePly,
    isReviewingHistory,
    orientation,
    playerColor,
    isPlayerTurn,
    isCompleted,
    isFailedDraw,
    mistakes,
    hintsUsed,
    activeHint,
    squareHighlights,
    isShaking,
    latestNote,
    feedback,
    playerMovesPlayed,
    accuracy,
    lastMove: viewedMove
      ? { from: viewedMove.from, to: viewedMove.to }
      : null,
    setCategoryFilter,
    startEndgameDrill,
    handleRestart,
    handleUndoTurn,
    handleNextEndgame,
    handleMoveAttempt,
    handleRequestHint,
    handleGoToPly,
    handleFlipOrientation,
  };
}
