import {
  ALL_SQUARES,
  CHESS_FILES,
  getSquareColor,
  type BoardOrientation,
  type ChessFile,
  type ChessSquare,
} from "@/features/chess-board";
import type {
  CoordinateEvaluation,
  CoordinatePerspective,
  SquareColor,
  SquareColorEvaluation,
} from "../types/coordinate-drill";

export function pickNextTargetSquare(
  previousSquare: ChessSquare | null,
  rng: () => number = Math.random,
): ChessSquare {
  const candidates = previousSquare
    ? ALL_SQUARES.filter((square) => square !== previousSquare)
    : ALL_SQUARES;

  const index = Math.min(
    candidates.length - 1,
    Math.max(0, Math.floor(rng() * candidates.length)),
  );

  return candidates[index] ?? "e4";
}

export function evaluateCoordinateClick(
  target: ChessSquare,
  clicked: ChessSquare,
  currentStreak: number,
  bestStreak: number,
): CoordinateEvaluation {
  const isCorrect = target === clicked;
  const nextStreak = isCorrect ? currentStreak + 1 : 0;
  const nextBestStreak = Math.max(bestStreak, nextStreak);

  return {
    isCorrect,
    nextStreak,
    nextBestStreak,
  };
}

export function evaluateSquareColorAnswer(
  target: ChessSquare,
  selectedColor: SquareColor,
  currentStreak: number,
  bestStreak: number,
): SquareColorEvaluation {
  const expectedColor = getSquareColor(target);
  const isCorrect = expectedColor === selectedColor;
  const nextStreak = isCorrect ? currentStreak + 1 : 0;
  const nextBestStreak = Math.max(bestStreak, nextStreak);

  return {
    isCorrect,
    expectedColor,
    nextStreak,
    nextBestStreak,
  };
}

export function formatSquareColorExplanation(target: ChessSquare): string {
  const color = getSquareColor(target);
  const fileLetter = target[0] as ChessFile;
  const fileNum = CHESS_FILES.indexOf(fileLetter) + 1;
  const rankNum = Number(target[1]);
  const sum = fileNum + rankNum;
  const parityRule = sum % 2 === 0 ? "even = dark" : "odd = light";
  return `${target} is a ${color} square (${fileLetter}=${fileNum} + ${rankNum} = ${sum}, ${parityRule}).`;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.min(i, Math.max(0, Math.floor(rng() * (i + 1))));
    const temp = copy[i];
    copy[i] = copy[j]!;
    copy[j] = temp!;
  }
  return copy;
}

export function generateCoordinateChoices(
  target: ChessSquare,
  rng: () => number = Math.random,
): ChessSquare[] {
  const fileIdx = CHESS_FILES.indexOf(target[0] as ChessFile);
  const rankNum = Number(target[1]);

  const toSquare = (fIdx: number, rNum: number): ChessSquare | null => {
    if (fIdx < 0 || fIdx > 7 || rNum < 1 || rNum > 8) {
      return null;
    }
    return `${CHESS_FILES[fIdx]}${rNum}` as ChessSquare;
  };

  // Plausible distractors: 180-degree perspective flip, file/rank mirrors, and close neighbors
  const candidatePool = [
    toSquare(7 - fileIdx, 9 - rankNum),
    toSquare(7 - fileIdx, rankNum),
    toSquare(fileIdx, 9 - rankNum),
    toSquare(fileIdx + 1, rankNum),
    toSquare(fileIdx - 1, rankNum),
    toSquare(fileIdx, rankNum + 1),
    toSquare(fileIdx, rankNum - 1),
    toSquare(fileIdx + 1, rankNum + 1),
    toSquare(fileIdx - 1, rankNum - 1),
  ].filter((sq): sq is ChessSquare => sq !== null && sq !== target);

  const uniquePool = Array.from(new Set(candidatePool));
  const shuffledDistractors = shuffleWithRng(uniquePool, rng);
  const selectedDistractors: ChessSquare[] = shuffledDistractors.slice(0, 3);

  if (selectedDistractors.length < 3) {
    const fallback = shuffleWithRng(
      ALL_SQUARES.filter(
        (sq) => sq !== target && !selectedDistractors.includes(sq),
      ),
      rng,
    );
    for (const sq of fallback) {
      if (selectedDistractors.length >= 3) break;
      selectedDistractors.push(sq);
    }
  }

  return shuffleWithRng([target, ...selectedDistractors], rng);
}

export function resolveBoardOrientation(
  perspective: CoordinatePerspective,
  rng: () => number = Math.random,
): BoardOrientation {
  if (perspective === "white" || perspective === "black") {
    return perspective;
  }
  return rng() < 0.5 ? "white" : "black";
}
