"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { ChessPieceIcon } from "./ChessPieceIcon";
import type { PieceColor, PromotionPiece } from "../types/board";

const PROMOTION_OPTIONS: Array<{ piece: PromotionPiece; label: string }> = [
  { piece: "q", label: "Queen" },
  { piece: "r", label: "Rook" },
  { piece: "b", label: "Bishop" },
  { piece: "n", label: "Knight" },
];

export interface PromotionDialogProps {
  isOpen: boolean;
  color: PieceColor;
  onSelect: (piece: PromotionPiece) => void;
  onCancel: () => void;
}

export function PromotionDialog({
  isOpen,
  color,
  onSelect,
  onCancel,
}: PromotionDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Choose promotion piece</DialogTitle>
          <DialogDescription>
            Select the piece to replace your promoted pawn.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-4 gap-2 pt-2">
          {PROMOTION_OPTIONS.map((option) => (
            <button
              key={option.piece}
              type="button"
              onClick={() => onSelect(option.piece)}
              className="flex min-w-0 flex-col items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 p-2 text-xs font-medium text-stone-800 transition-colors hover:border-emerald-600 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer sm:p-3"
            >
              <ChessPieceIcon
                piece={{ type: option.piece, color }}
                className="h-11 w-11"
              />
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
