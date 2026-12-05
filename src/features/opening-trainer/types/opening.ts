export type OpeningSide = "white" | "black";
export type OpeningDifficulty = "Beginner" | "Intermediate" | "Club";

export interface OpeningMoveStep {
  san: string;
  coachingNote: string;
}

export interface OpeningLine {
  id: string;
  name: string;
  eco: string;
  side: OpeningSide;
  difficulty: OpeningDifficulty;
  summary: string;
  keyIdeas: string[];
  moves: OpeningMoveStep[];
}

export type OpeningSideFilter = "all" | "white" | "black";
