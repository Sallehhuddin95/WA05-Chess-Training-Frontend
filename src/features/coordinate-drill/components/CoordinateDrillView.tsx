"use client";

import type { FormEvent } from "react";
import {
  ArrowLeftRight,
  Clock,
  Compass,
  Contrast,
  Eye,
  EyeOff,
  Flame,
  Keyboard,
  Play,
  RotateCcw,
  Square,
  Tag,
  Target,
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
import { Switch } from "@/components/ui/Switch";
import {
  ChessBoard,
  MoveFeedbackBanner,
  STANDARD_START_FEN,
} from "@/features/chess-board";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import { BOARD_THEME_MAP } from "@/lib/board-theme-catalog";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/utils/format-duration";
import { useCoordinateDrill } from "../hooks/useCoordinateDrill";
import type {
  CoordinateDrillMode,
  CoordinatePerspective,
  CoordinateTimerMode,
  NameSquareInputMode,
} from "../types/coordinate-drill";

const DRILL_MODE_OPTIONS: Array<{
  value: CoordinateDrillMode;
  label: string;
  subtitle: string;
  icon: typeof Compass;
}> = [
  {
    value: "find-square",
    label: "Find Square",
    subtitle: "Click the prompted square",
    icon: Compass,
  },
  {
    value: "square-color",
    label: "Square Color",
    subtitle: "Mental Light vs. Dark",
    icon: Contrast,
  },
  {
    value: "name-square",
    label: "Name Square",
    subtitle: "Identify highlighted square",
    icon: Tag,
  },
];

const TIMER_OPTIONS: Array<{ value: CoordinateTimerMode; label: string }> = [
  { value: 30, label: "30s" },
  { value: 60, label: "60s" },
  { value: 0, label: "Untimed" },
];

const PERSPECTIVE_OPTIONS: Array<{
  value: CoordinatePerspective;
  label: string;
}> = [
  { value: "white", label: "White" },
  { value: "black", label: "Black" },
  { value: "random", label: "Random" },
];

const NAME_INPUT_OPTIONS: Array<{
  value: NameSquareInputMode;
  label: string;
}> = [
  { value: "choices", label: "Choices" },
  { value: "type", label: "Type" },
];

export function CoordinateDrillView() {
  const drill = useCoordinateDrill();
  const boardTheme = useAppUiStore((state) => state.boardTheme);
  const activePalette = BOARD_THEME_MAP[boardTheme];

  const isRunning = drill.phase === "running";
  const isBoardVisible = drill.drillMode !== "square-color";

  const handleTypedSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    drill.handleNameSquareAnswer(drill.typedCoordinate);
  };

  const promptEyebrow =
    drill.drillMode === "square-color"
      ? isRunning
        ? "Square color?"
        : "Mental visualization"
      : drill.drillMode === "name-square"
        ? isRunning
          ? "Identify square"
          : "Reverse mode"
        : isRunning
          ? "Click square"
          : "Next prompt";

  const promptValue =
    !isRunning
      ? "--"
      : drill.drillMode === "name-square"
        ? "?"
        : drill.targetSquare;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-stone-950">
            Board Coordinate & Vision Drill
          </h1>
          <p className="text-sm text-stone-600">
            Train fast square lookup, blindfold Light/Dark color recall, and
            reverse square naming from White or Black view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isBoardVisible ? (
            <>
              <Badge variant={drill.isBlindfold ? "warning" : "secondary"}>
                {drill.isBlindfold ? "Blindfold mode" : "Labels visible"}
              </Badge>
              <Badge
                variant={
                  drill.boardOrientation === "white" ? "whiteSide" : "blackSide"
                }
              >
                {drill.boardOrientation === "white" ? "White view" : "Black view"}
              </Badge>
            </>
          ) : (
            <Badge variant="warning">Mental blindfold active</Badge>
          )}
        </div>
      </div>

      <div
        role="group"
        aria-label="Coordinate drill mode"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {DRILL_MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = drill.drillMode === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={isRunning}
              aria-pressed={isSelected}
              onClick={() => drill.handleSelectDrillMode(option.value)}
              className={cn(
                "flex min-w-0 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
                isSelected
                  ? "border-emerald-700 bg-emerald-50/80 text-emerald-950 shadow-xs"
                  : "border-stone-200 bg-white text-stone-800 hover:bg-stone-50",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                  isSelected
                    ? "bg-emerald-700 text-white"
                    : "bg-stone-100 text-stone-600",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  {option.label}
                </span>
                <span className="block truncate text-xs text-stone-500">
                  {option.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-4 shadow-xs sm:px-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                {promptEyebrow}
              </p>
              <p
                data-testid="coordinate-target"
                className="font-mono text-4xl font-bold tracking-tight text-stone-950"
              >
                {promptValue}
              </p>
            </div>

            <div className="flex items-center gap-5 text-right">
              <div>
                <p className="text-xs text-stone-500">
                  {drill.timerMode > 0 ? "Time left" : "Elapsed"}
                </p>
                <p
                  data-testid="coordinate-timer"
                  className="flex items-center justify-end gap-1 font-mono text-xl font-bold text-stone-900"
                >
                  <Clock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  {formatDuration(drill.displaySeconds)}
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Streak</p>
                <p
                  data-testid="coordinate-streak"
                  className="flex items-center justify-end gap-1 font-mono text-xl font-bold text-amber-600"
                >
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  {drill.currentStreak}
                </p>
              </div>
            </div>
          </div>

          {drill.drillMode === "square-color" ? (
            <div
              data-testid="square-color-stage"
              className={cn(
                "rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-8",
                drill.isShaking && "animate-board-shake",
              )}
            >
              <div className="flex flex-col items-center text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {isRunning
                    ? "Visualize this square on an empty board"
                    : "Board hidden during Square Color drill"}
                </p>
                <div className="my-5 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-stone-200 bg-stone-50 shadow-inner">
                  <span className="font-mono text-5xl font-bold tracking-tight text-stone-950">
                    {isRunning ? drill.targetSquare : "?"}
                  </span>
                </div>

                <div className="grid w-full max-w-md grid-cols-2 gap-3">
                  <button
                    type="button"
                    data-testid="answer-light"
                    disabled={!isRunning}
                    onClick={() => drill.handleSquareColorAnswer("light")}
                    className="flex min-w-0 flex-col items-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-3 py-4 text-stone-900 shadow-xs transition-all hover:border-emerald-600 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span
                      aria-hidden="true"
                      className="h-10 w-10 rounded-lg border border-stone-900/20 shadow-xs"
                      style={{ backgroundColor: activePalette.lightHex }}
                    />
                    <span className="text-sm font-semibold">Light Square</span>
                    <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] text-stone-500">
                      Key L
                    </span>
                  </button>

                  <button
                    type="button"
                    data-testid="answer-dark"
                    disabled={!isRunning}
                    onClick={() => drill.handleSquareColorAnswer("dark")}
                    className="flex min-w-0 flex-col items-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-3 py-4 text-stone-900 shadow-xs transition-all hover:border-emerald-600 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span
                      aria-hidden="true"
                      className="h-10 w-10 rounded-lg border border-stone-900/20 shadow-xs"
                      style={{ backgroundColor: activePalette.darkHex }}
                    />
                    <span className="text-sm font-semibold">Dark Square</span>
                    <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] text-stone-500">
                      Key D
                    </span>
                  </button>
                </div>

                {!isRunning ? (
                  <div className="mt-5 w-full rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-600">
                    Parity anchor:{" "}
                    <span className="font-mono font-semibold text-stone-900">
                      a1
                    </span>{" "}
                    is Dark (1+1=2 even),{" "}
                    <span className="font-mono font-semibold text-stone-900">
                      h1
                    </span>{" "}
                    &{" "}
                    <span className="font-mono font-semibold text-stone-900">
                      e4
                    </span>{" "}
                    are Light (odd sum).
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <ChessBoard
              fen={STANDARD_START_FEN}
              orientation={drill.boardOrientation}
              isInteractive={false}
              shouldShowCoordinates={!drill.isBlindfold}
              shouldShowPieces={drill.shouldShowPieces}
              squareHighlights={drill.squareHighlights}
              isShaking={drill.isShaking}
              onSquareClick={
                drill.drillMode === "find-square"
                  ? drill.handleSquareClick
                  : undefined
              }
            />
          )}

          <MoveFeedbackBanner feedback={drill.feedback} />
        </div>

        <div className="min-w-0 space-y-4">
          {drill.drillMode === "name-square" ? (
            <Card data-testid="name-square-controls" className="min-w-0 border-emerald-200/80">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <Keyboard className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    Identify the Blue Square
                  </CardTitle>
                  <div
                    role="group"
                    aria-label="Name square answer style"
                    className="inline-flex rounded-lg bg-stone-100 p-0.5"
                  >
                    {NAME_INPUT_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={drill.nameInputMode === option.value}
                        onClick={() => drill.setNameInputMode(option.value)}
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                          drill.nameInputMode === option.value
                            ? "bg-white text-stone-950 shadow-xs"
                            : "text-stone-600 hover:text-stone-900",
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {drill.nameInputMode === "choices" ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {drill.choices.map((square) => (
                      <button
                        key={square}
                        type="button"
                        data-testid={`coordinate-choice-${square}`}
                        disabled={!isRunning}
                        onClick={() => drill.handleNameSquareAnswer(square)}
                        className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-2.5 font-mono text-base font-bold text-stone-900 transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {square}
                      </button>
                    ))}
                  </div>
                ) : (
                  <form onSubmit={handleTypedSubmit} className="space-y-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Input
                        aria-label="Type highlighted square coordinate"
                        placeholder="e.g. e4"
                        maxLength={2}
                        autoComplete="off"
                        disabled={!isRunning}
                        value={drill.typedCoordinate}
                        onChange={(event) =>
                          drill.setTypedCoordinate(event.target.value)
                        }
                        className="min-w-0 flex-1 font-mono uppercase"
                      />
                      <Button
                        type="submit"
                        disabled={!isRunning}
                        className="shrink-0"
                      >
                        Submit
                      </Button>
                    </div>
                    {drill.typedInputError ? (
                      <p
                        role="alert"
                        className="text-xs font-medium text-rose-600"
                      >
                        {drill.typedInputError}
                      </p>
                    ) : null}
                  </form>
                )}
              </CardContent>
            </Card>
          ) : null}

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Session Controls</CardTitle>
              <CardDescription>
                {drill.drillMode === "square-color"
                  ? "Configure session duration and train instant mental square color recall."
                  : "Configure duration, board perspective, and blindfold label visibility."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {!isRunning ? (
                  <Button
                    type="button"
                    size="lg"
                    className="flex-1"
                    onClick={drill.handleStart}
                  >
                    <Play className="h-4 w-4" />
                    <span>
                      {drill.phase === "completed" ? "Play again" : "Start drill"}
                    </span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="destructive"
                    size="lg"
                    className="flex-1"
                    onClick={drill.handleFinishNow}
                  >
                    <Square className="h-4 w-4" />
                    <span>End session</span>
                  </Button>
                )}

                {isBoardVisible ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={isRunning}
                    onClick={drill.handleFlipBoard}
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                    <span>Flip</span>
                  </Button>
                ) : null}
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Timer Mode
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {TIMER_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isRunning}
                      onClick={() => drill.handleSelectTimerMode(option.value)}
                      aria-pressed={drill.timerMode === option.value}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer disabled:opacity-50",
                        drill.timerMode === option.value
                          ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {isBoardVisible ? (
                <>
                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Board Perspective
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PERSPECTIVE_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          disabled={isRunning}
                          onClick={() =>
                            drill.handleSelectPerspective(option.value)
                          }
                          aria-pressed={drill.perspective === option.value}
                          className={cn(
                            "rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer disabled:opacity-50",
                            drill.perspective === option.value
                              ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                              : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-stone-800">
                        {drill.isBlindfold ? (
                          <EyeOff
                            className="h-4 w-4 shrink-0 text-amber-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Eye
                            className="h-4 w-4 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                        )}
                        <label htmlFor="blindfold-toggle">
                          Hide rank & file labels (Blindfold)
                        </label>
                      </div>
                      <Switch
                        id="blindfold-toggle"
                        checked={drill.isBlindfold}
                        onCheckedChange={drill.setIsBlindfold}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5">
                      <label
                        htmlFor="pieces-toggle"
                        className="min-w-0 text-sm font-medium text-stone-800"
                      >
                        Show starting pieces on board
                      </label>
                      <Switch
                        id="pieces-toggle"
                        checked={drill.shouldShowPieces}
                        onCheckedChange={drill.setShouldShowPieces}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-xs text-amber-950">
                  The chessboard stays hidden in Square Color mode to build true
                  mental visualization. Press{" "}
                  <span className="font-mono font-semibold">L</span> for Light
                  or <span className="font-mono font-semibold">D</span> for Dark
                  for rapid keyboard drilling.
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-emerald-700" />
                Live Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 p-3">
                <p className="text-xs text-stone-500">Accuracy</p>
                <p
                  data-testid="coordinate-accuracy"
                  className="mt-1 text-2xl font-bold text-stone-950"
                >
                  {drill.accuracy}%
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 p-3">
                <p className="text-xs text-stone-500">Score</p>
                <p
                  data-testid="coordinate-score"
                  className="mt-1 text-2xl font-bold text-stone-950"
                >
                  {drill.correctCount} / {drill.totalAttempts}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 p-3">
                <p className="text-xs text-stone-500">Session best streak</p>
                <p
                  data-testid="coordinate-best-streak"
                  className="mt-1 text-xl font-bold text-stone-950"
                >
                  {drill.bestStreak}
                </p>
              </div>
              <div className="min-w-0 rounded-lg border border-stone-200 bg-stone-50 p-3">
                <p className="text-xs text-stone-500">All-time best streak</p>
                <p className="mt-1 text-xl font-bold text-emerald-800">
                  {Math.max(drill.bestStreak, drill.allTimeBestStreak)}
                </p>
              </div>
            </CardContent>
          </Card>

          {drill.phase === "completed" ? (
            <Card className="border-emerald-200 bg-emerald-50/40">
              <CardHeader>
                <CardTitle>Session Summary</CardTitle>
                <CardDescription>
                  Saved to your local progress log.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {drill.missedSquares.length > 0 ? (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Squares to review
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {drill.missedSquares.map((square) => (
                        <Badge key={square} variant="destructive">
                          {square}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-emerald-900">
                    Clean run with zero missed squares.
                  </p>
                )}

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={drill.handleStart}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Run another session</span>
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
