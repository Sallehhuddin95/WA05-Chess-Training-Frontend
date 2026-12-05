"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isValidSquare,
  type BoardOrientation,
  type ChessSquare,
  type MoveFeedback,
  type SquareHighlightMap,
} from "@/features/chess-board";
import { useTrainingProgress } from "@/features/progress";
import { calculateAccuracy } from "@/utils/calculate-accuracy";
import {
  evaluateCoordinateClick,
  evaluateSquareColorAnswer,
  formatSquareColorExplanation,
  generateCoordinateChoices,
  pickNextTargetSquare,
  resolveBoardOrientation,
} from "../services/coordinate-generator";
import type {
  CoordinateAttempt,
  CoordinateDrillMode,
  CoordinateDrillPhase,
  CoordinatePerspective,
  CoordinateTimerMode,
  NameSquareInputMode,
  SquareColor,
} from "../types/coordinate-drill";

function buildIdleFeedback(mode: CoordinateDrillMode): MoveFeedback {
  if (mode === "square-color") {
    return {
      status: "idle",
      title: "Ready for square color vision",
      detail:
        "Press Start drill and decide whether each coordinate is Light (L) or Dark (D) mentally without peeking at a board.",
    };
  }
  if (mode === "name-square") {
    return {
      status: "idle",
      title: "Ready to name the square",
      detail:
        "Press Start drill, look at the blue highlighted square on the board, and pick or type its algebraic coordinate.",
    };
  }
  return {
    status: "idle",
    title: "Ready for coordinate vision",
    detail:
      "Press Start drill, then click each prompted square on the board as fast and accurately as you can.",
  };
}

export function useCoordinateDrill() {
  const { progress, recordCoordinateSession } = useTrainingProgress();

  const [drillMode, setDrillMode] =
    useState<CoordinateDrillMode>("find-square");
  const [nameInputMode, setNameInputMode] =
    useState<NameSquareInputMode>("choices");
  const [phase, setPhase] = useState<CoordinateDrillPhase>("idle");
  const [timerMode, setTimerMode] = useState<CoordinateTimerMode>(60);
  const [perspective, setPerspective] = useState<CoordinatePerspective>("white");
  const [boardOrientation, setBoardOrientation] =
    useState<BoardOrientation>("white");
  const [isBlindfold, setIsBlindfold] = useState(false);
  const [shouldShowPieces, setShouldShowPieces] = useState(false);

  const [targetSquare, setTargetSquare] = useState<ChessSquare>("e4");
  const [choices, setChoices] = useState<ChessSquare[]>(() =>
    generateCoordinateChoices("e4", () => 0.25),
  );
  const [typedCoordinate, setTypedCoordinate] = useState("");
  const [typedInputError, setTypedInputError] = useState<string | null>(null);

  const [secondsRemaining, setSecondsRemaining] = useState<number>(60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [attempts, setAttempts] = useState<CoordinateAttempt[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [squareHighlights, setSquareHighlights] = useState<SquareHighlightMap>(
    {},
  );
  const [isShaking, setIsShaking] = useState(false);
  const [feedback, setFeedback] = useState<MoveFeedback>(() =>
    buildIdleFeedback("find-square"),
  );

  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSavedCurrentRunRef = useRef(false);
  const attemptsRef = useRef<CoordinateAttempt[]>([]);
  const bestStreakRef = useRef<number>(0);

  const correctCount = attempts.filter((item) => item.isCorrect).length;
  const totalAttempts = attempts.length;
  const accuracy = calculateAccuracy(correctCount, totalAttempts);

  const clearHighlightTimer = useCallback(() => {
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
  }, []);

  const finalizeSession = useCallback(
    (
      finalAttempts: CoordinateAttempt[],
      finalBestStreak: number,
      finalDurationSeconds: number,
    ) => {
      clearHighlightTimer();
      setPhase("completed");
      setSquareHighlights({});
      setTypedInputError(null);

      const finalCorrect = finalAttempts.filter((item) => item.isCorrect).length;
      const finalTotal = finalAttempts.length;
      const finalAccuracy = calculateAccuracy(finalCorrect, finalTotal);

      setFeedback({
        status: "complete",
        title: "Session complete",
        detail:
          finalTotal > 0
            ? `Scored ${finalCorrect}/${finalTotal} (${finalAccuracy}% accuracy) with a best streak of ${finalBestStreak}.`
            : "Session ended with no answers recorded.",
      });

      if (finalTotal > 0 && !hasSavedCurrentRunRef.current) {
        hasSavedCurrentRunRef.current = true;
        void recordCoordinateSession({
          attempts: finalTotal,
          correct: finalCorrect,
          bestStreak: finalBestStreak,
          durationSeconds: finalDurationSeconds,
          isTimed60s: timerMode === 60,
          isBlindfold: drillMode === "square-color" ? true : isBlindfold,
          drillVariant: drillMode,
        });
      }
    },
    [
      clearHighlightTimer,
      drillMode,
      isBlindfold,
      recordCoordinateSession,
      timerMode,
    ],
  );

  useEffect(() => {
    if (phase !== "running") {
      return;
    }

    const intervalId = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (timerMode > 0) {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalId);
            finalizeSession(
              attemptsRef.current,
              bestStreakRef.current,
              timerMode,
            );
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [finalizeSession, phase, timerMode]);

  useEffect(() => {
    return () => {
      clearHighlightTimer();
    };
  }, [clearHighlightTimer]);

  const handleSelectDrillMode = (nextMode: CoordinateDrillMode): void => {
    if (phase === "running") {
      return;
    }
    clearHighlightTimer();
    setDrillMode(nextMode);
    setPhase("idle");
    setSquareHighlights({});
    setTypedCoordinate("");
    setTypedInputError(null);
    setFeedback(buildIdleFeedback(nextMode));
  };

  const handleStart = (): void => {
    clearHighlightTimer();
    hasSavedCurrentRunRef.current = false;
    attemptsRef.current = [];
    bestStreakRef.current = 0;

    const nextOrientation = resolveBoardOrientation(perspective);
    const firstSquare = pickNextTargetSquare(null);
    const firstChoices = generateCoordinateChoices(firstSquare);

    setBoardOrientation(nextOrientation);
    setTargetSquare(firstSquare);
    setChoices(firstChoices);
    setTypedCoordinate("");
    setTypedInputError(null);
    setAttempts([]);
    setCurrentStreak(0);
    setBestStreak(0);
    setElapsedSeconds(0);
    setSecondsRemaining(timerMode);
    setSquareHighlights(
      drillMode === "name-square" ? { [firstSquare]: "target" } : {},
    );
    setPhase("running");

    if (drillMode === "square-color") {
      setFeedback({
        status: "info",
        title: `Is ${firstSquare} Light or Dark?`,
        detail: "Click Light / Dark or press L / D on your keyboard.",
      });
    } else if (drillMode === "name-square") {
      setFeedback({
        status: "info",
        title: "Name the highlighted square",
        detail:
          nameInputMode === "choices"
            ? "Select the algebraic coordinate of the blue highlighted square."
            : "Type the coordinate (e.g. e4) of the blue highlighted square and press Enter.",
      });
    } else {
      setFeedback({
        status: "info",
        title: `Find ${firstSquare}`,
        detail: isBlindfold
          ? "Blindfold mode active: locate the square without rank or file labels."
          : "Click the prompted algebraic square on the board.",
      });
    }
  };

  const handleFinishNow = (): void => {
    finalizeSession(attempts, bestStreak, elapsedSeconds);
  };

  const handleSelectTimerMode = (mode: CoordinateTimerMode): void => {
    setTimerMode(mode);
    if (phase !== "running") {
      setSecondsRemaining(mode);
    }
  };

  const handleSelectPerspective = (next: CoordinatePerspective): void => {
    setPerspective(next);
    if (next !== "random") {
      setBoardOrientation(next);
    }
  };

  const handleFlipBoard = (): void => {
    setBoardOrientation((prev) => {
      const flipped = prev === "white" ? "black" : "white";
      setPerspective(flipped);
      return flipped;
    });
  };

  const handleSquareClick = (clicked: ChessSquare): void => {
    if (phase !== "running" || drillMode !== "find-square") {
      return;
    }

    const evaluation = evaluateCoordinateClick(
      targetSquare,
      clicked,
      currentStreak,
      bestStreak,
    );

    const nextAttempt: CoordinateAttempt = {
      target: targetSquare,
      answer: clicked,
      isCorrect: evaluation.isCorrect,
    };

    const nextAttempts = [...attempts, nextAttempt];
    attemptsRef.current = nextAttempts;
    bestStreakRef.current = evaluation.nextBestStreak;
    setAttempts(nextAttempts);
    setCurrentStreak(evaluation.nextStreak);
    setBestStreak(evaluation.nextBestStreak);

    clearHighlightTimer();

    if (evaluation.isCorrect) {
      const nextTarget = pickNextTargetSquare(targetSquare);
      setSquareHighlights({ [clicked]: "correct" });
      setTargetSquare(nextTarget);
      setFeedback({
        status: "correct",
        title: `Correct: ${clicked}`,
        detail: `Streak ${evaluation.nextStreak}. Next square: ${nextTarget}.`,
      });
    } else {
      setIsShaking(true);
      setSquareHighlights({
        [clicked]: "blunder",
        [targetSquare]: "target",
      });
      setFeedback({
        status: "blunder",
        title: `Clicked ${clicked}, target is ${targetSquare}`,
        detail:
          "Streak reset. Click the blue-outlined target square or keep going.",
      });
      setTimeout(() => setIsShaking(false), 300);
    }

    highlightTimerRef.current = setTimeout(() => {
      setSquareHighlights({});
    }, 550);
  };

  const handleSquareColorAnswer = useCallback(
    (selectedColor: SquareColor): void => {
      if (phase !== "running" || drillMode !== "square-color") {
        return;
      }

      const evaluation = evaluateSquareColorAnswer(
        targetSquare,
        selectedColor,
        currentStreak,
        bestStreak,
      );

      const nextAttempt: CoordinateAttempt = {
        target: targetSquare,
        answer: selectedColor,
        isCorrect: evaluation.isCorrect,
      };

      const nextAttempts = [...attemptsRef.current, nextAttempt];
      attemptsRef.current = nextAttempts;
      bestStreakRef.current = evaluation.nextBestStreak;
      setAttempts(nextAttempts);
      setCurrentStreak(evaluation.nextStreak);
      setBestStreak(evaluation.nextBestStreak);

      const nextTarget = pickNextTargetSquare(targetSquare);
      setTargetSquare(nextTarget);

      if (evaluation.isCorrect) {
        setFeedback({
          status: "correct",
          title: `Correct: ${targetSquare} is ${evaluation.expectedColor}`,
          detail: `Streak ${evaluation.nextStreak}. Next square: ${nextTarget}.`,
        });
      } else {
        setIsShaking(true);
        setFeedback({
          status: "blunder",
          title: `Missed ${targetSquare}`,
          detail: `${formatSquareColorExplanation(targetSquare)} Next square: ${nextTarget}.`,
        });
        setTimeout(() => setIsShaking(false), 300);
      }
    },
    [bestStreak, currentStreak, drillMode, phase, targetSquare],
  );

  useEffect(() => {
    if (phase !== "running" || drillMode !== "square-color") {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const targetEl = event.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === "INPUT" ||
          targetEl.tagName === "TEXTAREA" ||
          targetEl.tagName === "SELECT")
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === "l") {
        event.preventDefault();
        handleSquareColorAnswer("light");
      } else if (key === "d") {
        event.preventDefault();
        handleSquareColorAnswer("dark");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drillMode, handleSquareColorAnswer, phase]);

  const handleNameSquareAnswer = (rawAnswer: string): boolean => {
    if (phase !== "running" || drillMode !== "name-square") {
      return false;
    }

    const normalized = rawAnswer.trim().toLowerCase();
    if (!isValidSquare(normalized)) {
      setTypedInputError("Enter a valid square from a1 to h8.");
      return false;
    }

    setTypedInputError(null);
    setTypedCoordinate("");

    const evaluation = evaluateCoordinateClick(
      targetSquare,
      normalized,
      currentStreak,
      bestStreak,
    );

    const nextAttempt: CoordinateAttempt = {
      target: targetSquare,
      answer: normalized,
      isCorrect: evaluation.isCorrect,
    };

    const nextAttempts = [...attempts, nextAttempt];
    attemptsRef.current = nextAttempts;
    bestStreakRef.current = evaluation.nextBestStreak;
    setAttempts(nextAttempts);
    setCurrentStreak(evaluation.nextStreak);
    setBestStreak(evaluation.nextBestStreak);

    clearHighlightTimer();

    if (evaluation.isCorrect) {
      const nextTarget = pickNextTargetSquare(targetSquare);
      const nextChoices = generateCoordinateChoices(nextTarget);
      setTargetSquare(nextTarget);
      setChoices(nextChoices);
      setSquareHighlights({
        [normalized]: "correct",
        [nextTarget]: "target",
      });
      setFeedback({
        status: "correct",
        title: `Correct: ${normalized}`,
        detail: `Streak ${evaluation.nextStreak}. Identify the next highlighted square.`,
      });
      highlightTimerRef.current = setTimeout(() => {
        setSquareHighlights({ [nextTarget]: "target" });
      }, 450);
      return true;
    }

    setIsShaking(true);
    setSquareHighlights({
      [normalized]: "blunder",
      [targetSquare]: "target",
    });
    setFeedback({
      status: "blunder",
      title: `Not ${normalized}`,
      detail:
        "Streak reset. The rose square shows your guess—identify the blue highlighted square.",
    });
    setTimeout(() => setIsShaking(false), 300);
    highlightTimerRef.current = setTimeout(() => {
      setSquareHighlights({ [targetSquare]: "target" });
    }, 600);
    return true;
  };

  const missedSquares = Array.from(
    new Set(
      attempts.filter((item) => !item.isCorrect).map((item) => item.target),
    ),
  );

  return {
    drillMode,
    nameInputMode,
    phase,
    timerMode,
    perspective,
    boardOrientation,
    isBlindfold,
    shouldShowPieces,
    targetSquare,
    choices,
    typedCoordinate,
    typedInputError,
    displaySeconds: timerMode > 0 ? secondsRemaining : elapsedSeconds,
    attempts,
    correctCount,
    totalAttempts,
    accuracy,
    currentStreak,
    bestStreak,
    allTimeBestStreak: progress.coordinateStats.bestStreak,
    allTimeBestScore60s: progress.coordinateStats.bestScoreIn60s,
    squareHighlights,
    isShaking,
    feedback,
    missedSquares,
    setIsBlindfold,
    setShouldShowPieces,
    setNameInputMode,
    setTypedCoordinate,
    handleSelectDrillMode,
    handleStart,
    handleFinishNow,
    handleSelectTimerMode,
    handleSelectPerspective,
    handleFlipBoard,
    handleSquareClick,
    handleSquareColorAnswer,
    handleNameSquareAnswer,
  };
}
