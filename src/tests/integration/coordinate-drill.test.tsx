import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { getSquareColor, type ChessSquare } from "@/features/chess-board";
import { CoordinateDrillView } from "@/features/coordinate-drill";
import { QueryTestProvider } from "../shared/fixtures/query-test-provider";

describe("CoordinateDrillView integration", () => {
  it("hides rank and file labels in blindfold mode and tracks accuracy and streak", async () => {
    const user = userEvent.setup();
    render(
      <QueryTestProvider>
        <CoordinateDrillView />
      </QueryTestProvider>,
    );

    expect(screen.getAllByTestId("rank-label")).toHaveLength(8);
    expect(screen.getAllByTestId("file-label")).toHaveLength(8);

    await user.click(
      screen.getByRole("switch", { name: /hide rank & file labels/i }),
    );
    expect(screen.queryByTestId("rank-label")).not.toBeInTheDocument();
    expect(screen.queryByTestId("file-label")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /start drill/i }));

    // Click first prompted square accurately
    const firstTarget = screen.getByTestId("coordinate-target").textContent;
    expect(firstTarget).toMatch(/^[a-h][1-8]$/);
    await user.click(screen.getByTestId(`square-${firstTarget}`));

    // Click second prompted square accurately
    const secondTarget = screen.getByTestId("coordinate-target").textContent;
    expect(secondTarget).toMatch(/^[a-h][1-8]$/);
    await user.click(screen.getByTestId(`square-${secondTarget}`));

    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("2");
    expect(screen.getByTestId("coordinate-best-streak")).toHaveTextContent("2");
    expect(screen.getByTestId("coordinate-accuracy")).toHaveTextContent("100%");

    // Click an incorrect square
    const thirdTarget = screen.getByTestId("coordinate-target").textContent;
    const wrongSquare = thirdTarget === "a1" ? "h8" : "a1";
    await user.click(screen.getByTestId(`square-${wrongSquare}`));

    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("0");
    expect(screen.getByTestId("coordinate-best-streak")).toHaveTextContent("2");
    expect(screen.getByTestId("coordinate-accuracy")).toHaveTextContent("67%");
    expect(screen.getByTestId("move-feedback")).toHaveAttribute(
      "data-status",
      "blunder",
    );
  });

  it("runs Square Color blindfold drill without exposing the chessboard and evaluates Light/Dark answers", async () => {
    const user = userEvent.setup();
    render(
      <QueryTestProvider>
        <CoordinateDrillView />
      </QueryTestProvider>,
    );

    await user.click(screen.getByRole("button", { name: /square color/i }));
    await user.click(screen.getByRole("button", { name: /start drill/i }));

    expect(screen.queryByTestId("chess-board")).not.toBeInTheDocument();
    expect(screen.getByTestId("square-color-stage")).toBeInTheDocument();

    const firstSquare = screen
      .getByTestId("coordinate-target")
      .textContent?.trim() as ChessSquare;
    expect(firstSquare).toMatch(/^[a-h][1-8]$/);

    const expectedFirstColor = getSquareColor(firstSquare);
    await user.click(screen.getByTestId(`answer-${expectedFirstColor}`));
    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("1");
    expect(screen.getByTestId("coordinate-accuracy")).toHaveTextContent("100%");

    const secondSquare = screen
      .getByTestId("coordinate-target")
      .textContent?.trim() as ChessSquare;
    const wrongSecondColor =
      getSquareColor(secondSquare) === "light" ? "dark" : "light";
    await user.click(screen.getByTestId(`answer-${wrongSecondColor}`));

    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("0");
    expect(screen.getByTestId("coordinate-accuracy")).toHaveTextContent("50%");
    expect(screen.getByTestId("move-feedback")).toHaveAttribute(
      "data-status",
      "blunder",
    );
  });

  it("runs Name Square reverse mode with smart choices, typed input, and invalid input validation", async () => {
    const user = userEvent.setup();
    render(
      <QueryTestProvider>
        <CoordinateDrillView />
      </QueryTestProvider>,
    );

    await user.click(screen.getByRole("button", { name: /name square/i }));
    await user.click(screen.getByRole("button", { name: /start drill/i }));

    // Target square should be hidden in prompt and highlighted on the board
    expect(screen.getByTestId("coordinate-target")).toHaveTextContent("?");
    const firstHighlighted = screen
      .getByTestId("chess-board")
      .querySelector('[data-highlight="target"]')
      ?.getAttribute("data-square") as ChessSquare;
    expect(firstHighlighted).toMatch(/^[a-h][1-8]$/);

    // Answer using the 4-choice buttons
    await user.click(screen.getByTestId(`coordinate-choice-${firstHighlighted}`));
    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("1");

    // Switch to Type mode and test invalid coordinate validation
    await user.click(screen.getByRole("button", { name: /^type$/i }));
    const input = screen.getByLabelText(/type highlighted square coordinate/i);
    await user.type(input, "z9");
    await user.click(screen.getByRole("button", { name: /^submit$/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/valid square/i);
    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("1");

    // Type the highlighted square accurately
    const secondHighlighted = screen
      .getByTestId("chess-board")
      .querySelector('[data-highlight="target"]')
      ?.getAttribute("data-square") as ChessSquare;
    await user.clear(input);
    await user.type(input, secondHighlighted);
    await user.click(screen.getByRole("button", { name: /^submit$/i }));

    expect(screen.getByTestId("coordinate-streak")).toHaveTextContent("2");
    expect(screen.getByTestId("coordinate-accuracy")).toHaveTextContent("100%");
  });
});
