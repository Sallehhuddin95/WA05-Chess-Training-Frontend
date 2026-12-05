export { CoordinateDrillView } from "./components/CoordinateDrillView";
export { useCoordinateDrill } from "./hooks/useCoordinateDrill";
export {
  evaluateCoordinateClick,
  evaluateSquareColorAnswer,
  formatSquareColorExplanation,
  generateCoordinateChoices,
  pickNextTargetSquare,
  resolveBoardOrientation,
} from "./services/coordinate-generator";
export type {
  CoordinateAttempt,
  CoordinateDrillMode,
  CoordinateDrillPhase,
  CoordinateEvaluation,
  CoordinatePerspective,
  CoordinateTimerMode,
  NameSquareInputMode,
  SquareColor,
  SquareColorEvaluation,
} from "./types/coordinate-drill";
