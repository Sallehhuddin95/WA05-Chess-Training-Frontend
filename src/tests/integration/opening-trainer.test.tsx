import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { OpeningTrainerView } from "@/features/opening-trainer";
import { QueryTestProvider } from "../shared/fixtures/query-test-provider";

describe("OpeningTrainerView integration", () => {
  it("plays opponent opening move for Black, shows hint, flags mistakes, and confirms main line", async () => {
    const user = userEvent.setup();
    render(
      <QueryTestProvider>
        <OpeningTrainerView initialOpeningId="sicilian-defense" />
      </QueryTestProvider>,
    );

    expect(screen.getByTestId("active-opening-title")).toHaveTextContent(
      "Sicilian Defense",
    );
    expect(screen.getByTestId("chess-board")).toHaveAttribute(
      "data-orientation",
      "black",
    );

    // Wait for automatic White opening move 1. e4
    await waitFor(() => {
      expect(screen.getByTestId("move-feedback")).toHaveTextContent(
        /opponent played e4/i,
      );
    });

    // Request a hint for Black's response c5
    await user.click(screen.getByRole("button", { name: /^hint$/i }));
    expect(screen.getByTestId("opening-hints")).toHaveTextContent("1");
    expect(screen.getByTestId("square-c7")).toHaveAttribute("data-hint", "true");
    expect(screen.getByTestId("square-c5")).toHaveAttribute("data-hint", "true");

    // Play an off-line move (e7-e5 instead of c7-c5)
    await user.click(screen.getByTestId("square-e7"));
    await user.click(screen.getByTestId("square-e5"));
    expect(screen.getByTestId("opening-mistakes")).toHaveTextContent("1");
    expect(screen.getByTestId("move-feedback")).toHaveAttribute(
      "data-status",
      "blunder",
    );

    // Execute the correct Sicilian move c7-c5
    await user.click(screen.getByTestId("square-c7"));
    await user.click(screen.getByTestId("square-c5"));

    expect(screen.getByTestId("opening-step-counter")).toHaveTextContent(
      "1 / 5 moves",
    );
  });
});
