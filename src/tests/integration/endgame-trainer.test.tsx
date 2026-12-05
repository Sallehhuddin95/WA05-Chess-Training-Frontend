import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EndgameTrainerView } from "@/features/endgame-trainer";
import { QueryTestProvider } from "../shared/fixtures/query-test-provider";

describe("EndgameTrainerView integration", () => {
  it("guides the Lucena bridge sequence with opponent reply, hint, and mistake feedback", async () => {
    const user = userEvent.setup();
    render(
      <QueryTestProvider>
        <EndgameTrainerView initialEndgameId="lucena-position" />
      </QueryTestProvider>,
    );

    expect(screen.getByTestId("active-endgame-title")).toHaveTextContent(
      /lucena position/i,
    );

    // Off-line move triggers mistake alert
    await user.click(screen.getByTestId("square-c1"));
    await user.click(screen.getByTestId("square-c4"));
    expect(screen.getByTestId("endgame-mistakes")).toHaveTextContent("1");
    expect(screen.getByTestId("move-feedback")).toHaveAttribute(
      "data-status",
      "blunder",
    );

    // Correct first move: Rd1+
    await user.click(screen.getByTestId("square-c1"));
    await user.click(screen.getByTestId("square-d1"));

    // Opponent responds Ke7 automatically
    await waitFor(() => {
      expect(screen.getByTestId("move-feedback")).toHaveTextContent(
        /opponent played ke7/i,
      );
    });

    // Request hint for the famous 4th-rank bridge move Rd4
    await user.click(screen.getByRole("button", { name: /^hint$/i }));
    expect(screen.getByTestId("square-d1")).toHaveAttribute("data-hint", "true");
    expect(screen.getByTestId("square-d4")).toHaveAttribute("data-hint", "true");
  });
});
