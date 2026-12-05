export { OpeningTrainerView } from "./components/OpeningTrainerView";
export type { OpeningTrainerViewProps } from "./components/OpeningTrainerView";
export { useOpeningTrainer } from "./hooks/useOpeningTrainer";
export {
  countPlayerMovesInOpening,
  evaluateOpeningPlayerMove,
  executeOpponentOpeningMove,
  getExpectedOpeningMove,
  getPlayerColorForOpening,
  isPlayerTurnInOpening,
} from "./services/opening-drill-engine";
export {
  OPENINGS_CATALOG,
  getOpeningById,
  getOpeningProgressRefs,
} from "./services/openings-catalog";
export type {
  OpeningDifficulty,
  OpeningLine,
  OpeningMoveStep,
  OpeningSide,
  OpeningSideFilter,
} from "./types/opening";
