export { EndgameTrainerView } from "./components/EndgameTrainerView";
export type { EndgameTrainerViewProps } from "./components/EndgameTrainerView";
export {
  useEndgameTrainer,
  type EndgameCategoryFilter,
} from "./hooks/useEndgameTrainer";
export {
  executeGuidedOpponentMove,
  getExpectedGuidedEndgameMove,
  getPlayerColorForEndgame,
  isFreePlayEndgameWon,
  isPlayerTurnInGuidedEndgame,
  pickBestEndgameMove,
} from "./services/endgame-engine";
export {
  ENDGAMES_CATALOG,
  getEndgameById,
  getEndgameProgressRefs,
} from "./services/endgames-catalog";
export type {
  EndgameCategory,
  EndgameDrill,
  EndgameGoal,
  EndgameGuidedStep,
  EndgameMode,
} from "./types/endgame";
