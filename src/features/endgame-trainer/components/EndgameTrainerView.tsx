"use client";

import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Crown,
  Lightbulb,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  ChessBoard,
  MoveFeedbackBanner,
  MoveHistoryControls,
} from "@/features/chess-board";
import { cn } from "@/lib/cn";
import {
  useEndgameTrainer,
  type EndgameCategoryFilter,
} from "../hooks/useEndgameTrainer";

const CATEGORY_FILTERS: EndgameCategoryFilter[] = [
  "All",
  "Checkmate",
  "Pawn Endgame",
  "Rook Endgame",
  "Queen Endgame",
];

export interface EndgameTrainerViewProps {
  initialEndgameId?: string;
}

export function EndgameTrainerView({
  initialEndgameId,
}: EndgameTrainerViewProps) {
  const trainer = useEndgameTrainer(initialEndgameId);

  const masteredCount = Object.values(trainer.endgameProgressMap).filter(
    (item) => item.isMastered,
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-950">
            Endgame Fundamentals Drill
          </h1>
          <p className="text-sm text-stone-600">
            Practice essential checkmates, pawn opposition, and classic Lucena
            and Philidor rook endgames.
          </p>
        </div>
        <Badge variant="success">
          {masteredCount} / {trainer.endgames.length} mastered
        </Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-[276px_minmax(0,1fr)] xl:items-start">
        <Card className="order-2 min-w-0 xl:order-1">
          <CardHeader className="space-y-3 pb-3">
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-4 w-4 text-emerald-700" />
              Endgame Positions
            </CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_FILTERS.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => trainer.setCategoryFilter(category)}
                  aria-pressed={trainer.categoryFilter === category}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                    trainer.categoryFilter === category
                      ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                      : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50",
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-2 pt-0">
            {trainer.filteredEndgames.map((drill) => {
              const isSelected = drill.id === trainer.selectedDrill.id;
              const record = trainer.endgameProgressMap[drill.id];
              const isMastered = Boolean(record?.isMastered);

              return (
                <button
                  key={drill.id}
                  type="button"
                  data-testid={`endgame-item-${drill.id}`}
                  onClick={() => trainer.startEndgameDrill(drill)}
                  className={cn(
                    "flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer",
                    isSelected
                      ? "border-emerald-700 bg-emerald-50/70"
                      : "border-stone-200 bg-white hover:bg-stone-50",
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {isMastered ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-3.5 w-3.5 shrink-0 text-stone-300"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate text-sm font-semibold text-stone-900">
                        {drill.title}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-5">
                      <Badge variant="secondary" className="px-2 py-0 text-[10px]">
                        {drill.category}
                      </Badge>
                      <Badge
                        variant={
                          drill.mode === "guided-line" ? "warning" : "outline"
                        }
                        className="px-2 py-0 text-[10px]"
                      >
                        {drill.mode === "guided-line"
                          ? "Guided technique"
                          : "Free play"}
                      </Badge>
                    </div>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="order-1 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,490px)_minmax(290px,1fr)] lg:items-start xl:order-2">
          <div className="min-w-0 space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  data-testid="active-endgame-title"
                  className="text-lg font-bold text-stone-950"
                >
                  {trainer.selectedDrill.title}
                </h2>
                <Badge variant="secondary">{trainer.selectedDrill.category}</Badge>
                <Badge
                  variant={
                    trainer.selectedDrill.playerSide === "white"
                      ? "whiteSide"
                      : "blackSide"
                  }
                >
                  Play as{" "}
                  {trainer.selectedDrill.playerSide === "white"
                    ? "White"
                    : "Black"}
                </Badge>
              </div>
              <p className="mt-1.5 text-sm text-stone-600">
                {trainer.selectedDrill.objectiveSummary}
              </p>
            </div>

            <ChessBoard
              fen={trainer.displayFen}
              orientation={trainer.orientation}
              isInteractive={trainer.isPlayerTurn && !trainer.isReviewingHistory}
              allowedMoverColor={trainer.playerColor}
              lastMove={trainer.lastMove}
              hint={trainer.isReviewingHistory ? null : trainer.activeHint}
              squareHighlights={trainer.squareHighlights}
              isShaking={trainer.isShaking}
              onMoveAttempt={trainer.handleMoveAttempt}
            />

            <MoveFeedbackBanner feedback={trainer.feedback} />
          </div>

          <div className="min-w-0 space-y-4">
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle>Drill Controls</CardTitle>
                <CardDescription>
                  {trainer.selectedDrill.mode === "guided-line"
                    ? "Execute the exact thematic technique step by step."
                    : "Convert the position freely against the defending engine."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-2.5">
                    <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                      Moves
                    </p>
                    <p
                      data-testid="endgame-moves-count"
                      className="text-lg font-bold text-stone-950"
                    >
                      {trainer.playerMovesPlayed}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-2.5">
                    <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                      Mistakes
                    </p>
                    <p
                      data-testid="endgame-mistakes"
                      className="text-lg font-bold text-rose-700"
                    >
                      {trainer.mistakes}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-2.5">
                    <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                      Accuracy
                    </p>
                    <p className="text-lg font-bold text-stone-950">
                      {trainer.accuracy}%
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="amber"
                    disabled={
                      !trainer.isPlayerTurn ||
                      trainer.isCompleted ||
                      trainer.isFailedDraw
                    }
                    onClick={trainer.handleRequestHint}
                    className="flex-1"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>Hint</span>
                  </Button>

                  {trainer.selectedDrill.mode === "free-play" ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={trainer.playedMoves.length === 0 || trainer.isCompleted}
                      onClick={trainer.handleUndoTurn}
                    >
                      <Undo2 className="h-4 w-4" />
                      <span>Undo</span>
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    variant="outline"
                    onClick={trainer.handleRestart}
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart</span>
                  </Button>

                  <Button
                    type="button"
                    variant={trainer.isCompleted ? "default" : "secondary"}
                    onClick={trainer.handleNextEndgame}
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>

                {trainer.isReviewingHistory ? (
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    className="w-full"
                    onClick={() => trainer.handleGoToPly(trainer.livePly)}
                  >
                    Return to active move
                  </Button>
                ) : null}

                <MoveHistoryControls
                  moves={trainer.playedMoves}
                  currentPly={trainer.viewPly}
                  orientation={trainer.orientation}
                  onGoToPly={trainer.handleGoToPly}
                  onFlipOrientation={trainer.handleFlipOrientation}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Technique Checklist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-sm text-emerald-950">
                  {trainer.latestNote}
                </div>
                <ul className="space-y-1.5 text-sm text-stone-700">
                  {trainer.selectedDrill.coachingTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
