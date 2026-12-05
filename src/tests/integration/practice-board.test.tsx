import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PracticeBoardView } from "@/features/chess-board";

describe("PracticeBoardView integration", () => {
  it("plays legal moves, navigates move history back and forward, and flips perspective", async () => {
    const user = userEvent.setup();
    render(<PracticeBoardView />);

    await user.click(screen.getByTestId("square-e2"));
    expect(screen.getByTestId("square-e4")).toHaveAttribute(
      "data-legal-target",
      "true",
    );

    await user.click(screen.getByTestId("square-e4"));
    expect(screen.getByTestId("move-feedback")).toHaveTextContent("Played e4");

    await user.click(screen.getByTestId("square-e7"));
    await user.click(screen.getByTestId("square-e5"));
    expect(screen.getByTestId("move-feedback")).toHaveTextContent("Played e5");

    await user.click(screen.getByRole("button", { name: "Previous move" }));
    expect(screen.getByTestId("move-feedback")).toHaveTextContent(
      "Reviewing ply 1: e4",
    );

    await user.click(screen.getByRole("button", { name: /flip to black/i }));
    expect(screen.getByTestId("chess-board")).toHaveAttribute(
      "data-orientation",
      "black",
    );

    await user.click(screen.getByRole("button", { name: "Next move" }));
    expect(screen.getByTestId("move-feedback")).toHaveTextContent(
      "Reviewing ply 2: e5",
    );
  });

  it("displays validation feedback when submitting an invalid FEN", async () => {
    const user = userEvent.setup();
    render(<PracticeBoardView />);

    await user.type(screen.getByLabelText("Load custom FEN"), "invalid-fen");
    await user.click(screen.getByRole("button", { name: "Load FEN" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/invalid fen/i);
  });
});
