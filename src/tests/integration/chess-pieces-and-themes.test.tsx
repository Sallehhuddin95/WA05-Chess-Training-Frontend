import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { BoardThemePicker } from "@/components/layout/BoardThemePicker";
import {
  ChessBoard,
  ChessPieceIcon,
  STANDARD_START_FEN,
  type PieceColor,
  type PieceType,
} from "@/features/chess-board";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import { BOARD_THEME_STORAGE_KEY } from "@/lib/board-theme-storage";

const PIECE_TYPES: PieceType[] = ["p", "r", "n", "b", "q", "k"];
const PIECE_COLORS: PieceColor[] = ["w", "b"];

describe("Original Muslim-friendly chess pieces and board color themes", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useAppUiStore.getState().setBoardTheme("walnut");
  });

  it("renders all 6 White and Black pieces using original 64x64 artwork with crescent-star King and dome Bishop", () => {
    for (const color of PIECE_COLORS) {
      for (const type of PIECE_TYPES) {
        const { container, unmount } = render(
          <ChessPieceIcon piece={{ type, color }} />,
        );
        const svg = container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg).toHaveAttribute("viewBox", "0 0 64 64");
        expect(svg).toHaveAttribute("data-piece-set", "crescent-original-v1");
        expect(svg).toHaveAttribute("data-piece-type", type);
        expect(svg).toHaveAttribute("data-piece-color", color);

        if (type === "k") {
          expect(
            container.querySelector('[data-motif="crescent-star"]'),
          ).not.toBeNull();
          expect(
            container.querySelector('[data-motif="cross"]'),
          ).toBeNull();
        }

        if (type === "b") {
          expect(
            container.querySelector('[data-motif="architectural-dome"]'),
          ).not.toBeNull();
          expect(
            container.querySelector('[data-motif="cross"]'),
          ).toBeNull();
        }

        unmount();
      }
    }
  });

  it("switches chessboard colors live and persists the selected theme to localStorage", async () => {
    const user = userEvent.setup();

    render(
      <div>
        <BoardThemePicker variant="inline" />
        <ChessBoard fen={STANDARD_START_FEN} />
      </div>,
    );

    const board = screen.getByTestId("chess-board");
    expect(board).toHaveAttribute("data-board-theme", "walnut");

    await user.click(screen.getByRole("button", { name: /emerald/i }));

    expect(board).toHaveAttribute("data-board-theme", "emerald");
    expect(window.localStorage.getItem(BOARD_THEME_STORAGE_KEY)).toBe(
      JSON.stringify("emerald"),
    );

    await user.click(screen.getByRole("button", { name: /ocean/i }));
    expect(board).toHaveAttribute("data-board-theme", "ocean");
    expect(window.localStorage.getItem(BOARD_THEME_STORAGE_KEY)).toBe(
      JSON.stringify("ocean"),
    );
  });
});
