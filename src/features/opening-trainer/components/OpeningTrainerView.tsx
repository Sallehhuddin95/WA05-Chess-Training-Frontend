"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Lightbulb,
  RotateCcw,
  Search,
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
import { Input } from "@/components/ui/Input";
import { Progress } from "@/components/ui/Progress";
import {
  ChessBoard,
  MoveFeedbackBanner,
  MoveHistoryControls,
} from "@/features/chess-board";
import { cn } from "@/lib/cn";
import { useOpeningTrainer } from "../hooks/useOpeningTrainer";
import type { OpeningSideFilter } from "../types/opening";

const SIDE_FILTERS: Array<{ value: OpeningSideFilter; label: string }> = [
  { value: "all", label: "All (20)" },
  { value: "white", label: "White (10)" },
  { value: "black", label: "Black (10)" },
];

export interface OpeningTrainerViewProps {
  initialOpeningId?: string;
}

export function OpeningTrainerView({
  initialOpeningId,
}: OpeningTrainerViewProps) {
  const trainer = useOpeningTrainer(initialOpeningId);
  const progressPercent =
    trainer.totalPlayerMoves > 0
      ? Math.round(
          (trainer.completedPlayerMoves / trainer.totalPlayerMoves) * 100,
        )
      : 0;

  const masteredCount = Object.values(trainer.openingProgressMap).filter(
    (item) => item.isMastered,
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-950">
            Opening Repertoire Trainer
          </h1>
          <p className="text-sm text-stone-600">
            20 essential openings (10 White, 10 Black). The trainer plays
            opponent moves automatically while you execute the main line.
          </p>
        </div>
        <Badge variant="success">
          {masteredCount} / {trainer.openings.length} mastered
        </Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-[276px_minmax(0,1fr)] xl:items-start">
        <Card className="order-2 min-w-0 xl:order-1">
          <CardHeader className="space-y-3 pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-700" />
                20 Core Openings
              </CardTitle>
              <span className="text-xs text-stone-500">
                {trainer.filteredOpenings.length} shown
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-lg bg-stone-100 p-1">
              {SIDE_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => trainer.setSideFilter(filter.value)}
                  aria-pressed={trainer.sideFilter === filter.value}
                  className={cn(
                    "min-w-0 truncate rounded-md px-1.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    trainer.sideFilter === filter.value
                      ? "bg-white text-stone-950 shadow-xs"
                      : "text-stone-600 hover:text-stone-900",
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <Input
                aria-label="Filter openings"
                placeholder="Search opening or ECO..."
                value={trainer.searchQuery}
                onChange={(event) => trainer.setSearchQuery(event.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>

          <CardContent className="max-h-[460px] space-y-1.5 overflow-y-auto pt-0">
            {trainer.filteredOpenings.length === 0 ? (
              <div className="rounded-lg border border-dashed border-stone-300 p-6 text-center">
                <p className="text-sm font-medium text-stone-800">
                  No openings match your filter
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    trainer.setSideFilter("all");
                    trainer.setSearchQuery("");
                  }}
                >
                  Clear filters
                </Button>
              </div>
            ) : (
              trainer.filteredOpenings.map((opening) => {
                const isSelected = opening.id === trainer.selectedOpening.id;
                const record = trainer.openingProgressMap[opening.id];
                const isMastered = Boolean(record?.isMastered);

                return (
                  <button
                    key={opening.id}
                    type="button"
                    data-testid={`opening-item-${opening.id}`}
                    onClick={() => trainer.startOpeningDrill(opening)}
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
                          {opening.name}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-5">
                        <Badge
                          variant={
                            opening.side === "white" ? "whiteSide" : "blackSide"
                          }
                          className="px-2 py-0 text-[10px]"
                        >
                          {opening.side === "white" ? "White" : "Black"}
                        </Badge>
                        <span className="font-mono text-xs text-stone-500">
                          {opening.eco}
                        </span>
                        <span className="text-xs text-stone-400">
                          {opening.difficulty}
                        </span>
                      </div>
                    </div>

                    {record ? (
                      <span className="shrink-0 text-xs font-medium text-emerald-800">
                        {record.bestAccuracy}%
                      </span>
                    ) : null}
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        <div className="order-1 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,490px)_minmax(290px,1fr)] lg:items-start xl:order-2">
          <div className="min-w-0 space-y-4">
            <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      data-testid="active-opening-title"
                      className="text-lg font-bold text-stone-950"
                    >
                      {trainer.selectedOpening.name}
                    </h2>
                    <Badge variant="outline">{trainer.selectedOpening.eco}</Badge>
                    <Badge
                      variant={
                        trainer.selectedOpening.side === "white"
                          ? "whiteSide"
                          : "blackSide"
                      }
                    >
                      Play as{" "}
                      {trainer.selectedOpening.side === "white"
                        ? "White"
                        : "Black"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-stone-600">
                    {trainer.selectedOpening.summary}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs text-stone-500">Line Progress</p>
                  <p
                    data-testid="opening-step-counter"
                    className="font-mono text-sm font-bold text-stone-900"
                  >
                    {trainer.completedPlayerMoves} / {trainer.totalPlayerMoves}{" "}
                    moves
                  </p>
                </div>
              </div>
              <Progress value={progressPercent} className="mt-3" />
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
                <CardTitle>Drill Actions</CardTitle>
                <CardDescription>
                  Use Hint if stuck, restart to drill cleanly, or jump to the
                  next opening.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-2.5">
                    <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                      Accuracy
                    </p>
                    <p
                      data-testid="opening-accuracy"
                      className="text-lg font-bold text-stone-950"
                    >
                      {trainer.accuracy}%
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-2.5">
                    <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                      Mistakes
                    </p>
                    <p
                      data-testid="opening-mistakes"
                      className="text-lg font-bold text-rose-700"
                    >
                      {trainer.mistakes}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 px-2 py-2.5">
                    <p className="truncate text-[11px] font-medium text-stone-500 sm:text-xs">
                      Hints
                    </p>
                    <p
                      data-testid="opening-hints"
                      className="text-lg font-bold text-amber-700"
                    >
                      {trainer.hintsUsed}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="amber"
                    disabled={!trainer.isPlayerTurn || trainer.isCompleted}
                    onClick={trainer.handleRequestHint}
                    className="flex-1"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>Hint</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={trainer.handleRestartLine}
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart</span>
                  </Button>
                  <Button
                    type="button"
                    variant={trainer.isCompleted ? "default" : "secondary"}
                    onClick={trainer.handleNextOpening}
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
                <CardTitle>Coaching Notes & Key Ideas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-sm text-emerald-950">
                  {trainer.latestCoachingNote}
                </div>
                <ul className="space-y-1.5 text-sm text-stone-700">
                  {trainer.selectedOpening.keyIdeas.map((idea) => (
                    <li key={idea} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700"
                      />
                      <span>{idea}</span>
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
