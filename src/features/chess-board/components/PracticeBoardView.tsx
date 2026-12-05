"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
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
import { BoardThemePicker } from "@/components/layout/BoardThemePicker";
import { ChessBoard } from "./ChessBoard";
import { MoveFeedbackBanner } from "./MoveFeedbackBanner";
import { MoveHistoryControls } from "./MoveHistoryControls";
import { useChessBoard } from "../hooks/useChessBoard";

export function PracticeBoardView() {
  const board = useChessBoard();
  const [fenDraft, setFenDraft] = useState("");
  const [didCopyFen, setDidCopyFen] = useState(false);

  const handleFenSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const isLoaded = board.handleLoadFen(fenDraft);
    if (isLoaded) {
      setFenDraft("");
    }
  };

  const handleCopyFen = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(board.currentFen);
      setDidCopyFen(true);
      setTimeout(() => setDidCopyFen(false), 1800);
    } catch {
      setDidCopyFen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-950">
            Interactive Practice Board
          </h1>
          <p className="text-sm text-stone-600">
            Test lines with full legal move checks, step through move history,
            and switch board perspectives.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={board.status.turn === "w" ? "whiteSide" : "blackSide"}>
            {board.status.turn === "w" ? "White to move" : "Black to move"}
          </Badge>
          {board.status.isCheckmate ? (
            <Badge variant="success">Checkmate</Badge>
          ) : board.status.isCheck ? (
            <Badge variant="destructive">Check</Badge>
          ) : board.status.isDraw ? (
            <Badge variant="warning">Draw</Badge>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-4">
          <ChessBoard
            fen={board.currentFen}
            orientation={board.orientation}
            shouldShowCoordinates={board.shouldShowCoordinates}
            lastMove={board.lastMove}
            squareHighlights={board.squareHighlights}
            isShaking={board.isShaking}
            onMoveAttempt={board.handleMoveAttempt}
          />
          <MoveFeedbackBanner feedback={board.feedback} />
        </div>

        <div className="min-w-0 space-y-4">
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Move History & Controls</CardTitle>
              <CardDescription>
                Step back or forward through moves, flip White/Black view, or
                reset the board.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <MoveHistoryControls
                moves={board.moves}
                currentPly={board.currentPly}
                orientation={board.orientation}
                onGoToPly={board.handleGoToPly}
                onFlipOrientation={board.handleFlipOrientation}
                onReset={board.handleReset}
              />

              <div className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-stone-800">
                  {board.shouldShowCoordinates ? (
                    <Eye className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
                  )}
                  <label htmlFor="practice-coords-toggle">
                    Show rank and file labels
                  </label>
                </div>
                <Switch
                  id="practice-coords-toggle"
                  checked={board.shouldShowCoordinates}
                  onCheckedChange={board.setShouldShowCoordinates}
                />
              </div>

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Board Color Theme
                </span>
                <BoardThemePicker
                  variant="inline"
                  testId="practice-board-theme-picker"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Position FEN</CardTitle>
              <CardDescription>
                Copy the current FEN or paste a custom position to analyze.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex min-w-0 items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md border border-stone-200 bg-stone-50 px-2.5 py-2 font-mono text-xs text-stone-700">
                  {board.currentFen}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={handleCopyFen}
                >
                  {didCopyFen ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{didCopyFen ? "Copied" : "Copy"}</span>
                </Button>
              </div>

              <form onSubmit={handleFenSubmit} className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    aria-label="Load custom FEN"
                    placeholder="Paste FEN position..."
                    value={fenDraft}
                    onChange={(event) => setFenDraft(event.target.value)}
                  />
                  <Button type="submit" variant="secondary" className="shrink-0">
                    Load FEN
                  </Button>
                </div>
                {board.fenError ? (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {board.fenError}
                  </p>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
