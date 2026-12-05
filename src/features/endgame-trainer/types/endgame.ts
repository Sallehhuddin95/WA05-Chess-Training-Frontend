import type { BoardOrientation } from "@/features/chess-board";

export type EndgameCategory =
  | "Checkmate"
  | "Pawn Endgame"
  | "Rook Endgame"
  | "Queen Endgame";

export type EndgameMode = "free-play" | "guided-line";
export type EndgameGoal = "checkmate" | "promote-and-win" | "technique";

export interface EndgameGuidedStep {
  san: string;
  coachingNote: string;
}

export interface EndgameDrill {
  id: string;
  title: string;
  category: EndgameCategory;
  difficulty: "Beginner" | "Intermediate" | "Club";
  mode: EndgameMode;
  goal: EndgameGoal;
  playerSide: BoardOrientation;
  fen: string;
  objectiveSummary: string;
  coachingTips: string[];
  guidedLine?: EndgameGuidedStep[];
}
