import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { getEndgameProgressRefs } from "@/features/endgame-trainer";
import { getOpeningProgressRefs } from "@/features/opening-trainer";
import {
  PROGRESS_STORAGE_KEY,
  ProgressSummaryView,
} from "@/features/progress";
import { buildTrainingProgressFixture } from "../shared/factories/progress-factory";
import { QueryTestProvider } from "../shared/fixtures/query-test-provider";

describe("ProgressSummaryView integration", () => {
  it("loads persisted progress from local storage and supports resetting progress", async () => {
    const user = userEvent.setup();
    const seeded = buildTrainingProgressFixture();
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(seeded));

    render(
      <QueryTestProvider>
        <ProgressSummaryView
          openings={getOpeningProgressRefs()}
          endgames={getEndgameProgressRefs()}
        />
      </QueryTestProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("progress-openings-mastered")).toHaveTextContent(
        "1 / 20",
      );
    });
    expect(screen.getByTestId("progress-endgames-mastered")).toHaveTextContent(
      "1 / 8",
    );

    await user.click(
      screen.getByRole("button", { name: /reset local progress/i }),
    );
    await user.click(screen.getByRole("button", { name: /^reset progress$/i }));

    await waitFor(() => {
      expect(screen.getByTestId("progress-openings-mastered")).toHaveTextContent(
        "0 / 20",
      );
    });
  });
});
