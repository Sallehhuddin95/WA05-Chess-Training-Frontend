import type { ChessSquare } from "@/features/chess-board";

export type CoordinateDrillMode = "find-square" | "square-color" | "name-square";
export type NameSquareInputMode = "choices" | "type";
export type SquareColor = "light" | "dark";
export type CoordinateTimerMode = 30 | 60 | 0;
export type CoordinatePerspective = "white" | "black" | "random";
export type CoordinateDrillPhase = "idle" | "running" | "completed";

export interface CoordinateAttempt {
  target: ChessSquare;
  answer: string;
  isCorrect: boolean;
}

export interface CoordinateEvaluation {
  isCorrect: boolean;
  nextStreak: number;
  nextBestStreak: number;
}

export interface SquareColorEvaluation extends CoordinateEvaluation {
  expectedColor: SquareColor;
}
