"use client";

import {
  ArrowLeftRight,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { BoardOrientation, MoveRecord } from "../types/board";

export interface MoveHistoryControlsProps {
  moves: MoveRecord[];
  currentPly: number;
  orientation: BoardOrientation;
  onGoToPly: (ply: number) => void;
  onFlipOrientation: () => void;
  onReset?: () => void;
  resetLabel?: string;
}

export function MoveHistoryControls({
  moves,
  currentPly,
  orientation,
  onGoToPly,
  onFlipOrientation,
  onReset,
  resetLabel = "Reset",
}: MoveHistoryControlsProps) {
  const maxPly = moves.length;
  const canStepBack = currentPly > 0;
  const canStepForward = currentPly < maxPly;

  const movePairs: Array<{
    moveNumber: number;
    white?: MoveRecord;
    black?: MoveRecord;
  }> = [];

  for (let index = 0; index < moves.length; index += 2) {
    movePairs.push({
      moveNumber: Math.floor(index / 2) + 1,
      white: moves[index],
      black: moves[index + 1],
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center gap-1"
          role="group"
          aria-label="Move history navigation"
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Go to starting position"
            disabled={!canStepBack}
            onClick={() => onGoToPly(0)}
          >
            <ChevronFirst className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous move"
            disabled={!canStepBack}
            onClick={() => onGoToPly(currentPly - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next move"
            disabled={!canStepForward}
            onClick={() => onGoToPly(currentPly + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Go to latest move"
            disabled={!canStepForward}
            onClick={() => onGoToPly(maxPly)}
          >
            <ChevronLast className="h-4 w-4" />
          </Button>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onFlipOrientation}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>
              {orientation === "white" ? "Flip to Black" : "Flip to White"}
            </span>
          </Button>
          {onReset ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onReset}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{resetLabel}</span>
            </Button>
          ) : null}
        </div>
      </div>

      <div
        data-testid="move-history-list"
        className="max-h-40 overflow-y-auto rounded-lg border border-stone-200 bg-stone-50 p-2.5 text-sm"
      >
        {movePairs.length === 0 ? (
          <p className="py-2 text-center text-xs text-stone-500">
            No moves played yet.
          </p>
        ) : (
          <ol className="space-y-1 font-mono text-xs sm:text-sm">
            {movePairs.map((pair) => {
              const whiteMove = pair.white;
              const blackMove = pair.black;
              return (
                <li
                  key={pair.moveNumber}
                  className="grid grid-cols-[2.25rem_1fr_1fr] items-center gap-1"
                >
                  <span className="text-stone-400">{pair.moveNumber}.</span>
                  {whiteMove ? (
                    <button
                      type="button"
                      onClick={() => onGoToPly(whiteMove.ply)}
                      className={cn(
                        "min-w-0 truncate rounded px-2 py-1 text-left transition-colors cursor-pointer",
                        currentPly === whiteMove.ply
                          ? "bg-emerald-700 font-semibold text-white"
                          : "text-stone-800 hover:bg-stone-200",
                      )}
                    >
                      {whiteMove.san}
                    </button>
                  ) : (
                    <span />
                  )}
                  {blackMove ? (
                    <button
                      type="button"
                      onClick={() => onGoToPly(blackMove.ply)}
                      className={cn(
                        "min-w-0 truncate rounded px-2 py-1 text-left transition-colors cursor-pointer",
                        currentPly === blackMove.ply
                          ? "bg-emerald-700 font-semibold text-white"
                          : "text-stone-800 hover:bg-stone-200",
                      )}
                    >
                      {blackMove.san}
                    </button>
                  ) : (
                    <span />
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
