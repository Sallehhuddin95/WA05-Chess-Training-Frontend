import { test, expect } from "../fixtures/app.fixture";
import {
  PROGRESS_STORAGE_KEY,
  buildSeededBrowserProgress,
} from "../factories/training-state.factory";

test.describe("Chess Drill Studio E2E @smoke", () => {
  test("renders Training Hub and navigates across all drill modules without horizontal overflow", async ({
    page,
    assertNoHorizontalOverflow,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /master openings, board vision/i }),
    ).toBeVisible();
    await assertNoHorizontalOverflow();

    await page.goto("/board");
    await expect(page.getByTestId("chess-board")).toBeVisible();
    await page.getByTestId("square-e2").click();
    await page.getByTestId("square-e4").click();
    await expect(page.getByTestId("move-feedback")).toContainText("Played e4");
    await assertNoHorizontalOverflow();
  });

  test("runs Coordinate Drill with blindfold toggle and updates streak", async ({
    page,
    assertNoHorizontalOverflow,
  }) => {
    await page.goto("/drills/coordinates");
    await assertNoHorizontalOverflow();

    await page
      .getByRole("switch", { name: /hide rank & file labels/i })
      .click();
    await expect(page.getByTestId("chess-board")).toHaveAttribute(
      "data-coordinates-visible",
      "false",
    );

    await page.getByRole("button", { name: /start drill/i }).click();
    const targetSquare = await page
      .getByTestId("coordinate-target")
      .textContent();
    expect(targetSquare).toMatch(/^[a-h][1-8]$/);

    await page.getByTestId(`square-${targetSquare}`).click();
    await expect(page.getByTestId("coordinate-streak")).toHaveText("1");
  });

  test("runs Opening Trainer and Endgame Drill with hints and mistake feedback", async ({
    page,
    assertNoHorizontalOverflow,
  }) => {
    await page.goto("/drills/openings?opening=italian-game");
    await assertNoHorizontalOverflow();
    await expect(page.getByTestId("active-opening-title")).toHaveText(
      "Italian Game",
    );

    await page.getByRole("button", { name: /^hint$/i }).click();
    await expect(page.getByTestId("square-e2")).toHaveAttribute(
      "data-hint",
      "true",
    );
    await page.getByTestId("square-e2").click();
    await page.getByTestId("square-e4").click();
    await expect(page.getByTestId("opening-step-counter")).toContainText(
      "1 / 5",
    );

    await page.goto("/drills/endgames?endgame=lucena-position");
    await assertNoHorizontalOverflow();
    await expect(page.getByTestId("active-endgame-title")).toContainText(
      "Lucena Position",
    );
    await page.getByTestId("square-c1").click();
    await page.getByTestId("square-d1").click();
    await expect(page.getByTestId("move-feedback")).toContainText(/Ke7|Rd1\+/);
  });

  test("persists and restores saved progress across reloads", async ({
    page,
    assertNoHorizontalOverflow,
  }) => {
    await page.addInitScript(
      ({ key, value }) => {
        window.localStorage.setItem(key, JSON.stringify(value));
      },
      { key: PROGRESS_STORAGE_KEY, value: buildSeededBrowserProgress() },
    );

    await page.goto("/progress");
    await assertNoHorizontalOverflow();
    await expect(page.getByTestId("progress-openings-mastered")).toHaveText(
      "1 / 20",
    );
  });

  test("renders original Muslim-friendly King piece and persists board color theme across reloads", async ({
    page,
    assertNoHorizontalOverflow,
  }) => {
    await page.goto("/board");
    await assertNoHorizontalOverflow();

    await expect(
      page.locator('svg[data-piece-type="k"][data-piece-set="crescent-original-v1"]').first(),
    ).toBeVisible();
    await expect(
      page.locator('[data-motif="crescent-star"]').first(),
    ).toBeVisible();

    const board = page.getByTestId("chess-board");
    await expect(board).toHaveAttribute("data-board-theme", "walnut");

    await page
      .getByTestId("practice-board-theme-picker")
      .getByRole("button", { name: /emerald/i })
      .click();
    await expect(board).toHaveAttribute("data-board-theme", "emerald");

    await page.reload();
    await assertNoHorizontalOverflow();
    await expect(page.getByTestId("chess-board")).toHaveAttribute(
      "data-board-theme",
      "emerald",
    );
  });

  test("runs Square Color and Name Square vision modes without layout overflow", async ({
    page,
    assertNoHorizontalOverflow,
  }) => {
    await page.goto("/drills/coordinates");
    await assertNoHorizontalOverflow();

    // Square Color mode
    await page.getByRole("button", { name: /square color/i }).click();
    await assertNoHorizontalOverflow();
    await page.getByRole("button", { name: /start drill/i }).click();
    await expect(page.getByTestId("square-color-stage")).toBeVisible();
    await expect(page.getByTestId("chess-board")).toHaveCount(0);

    const promptSquare = (
      await page.getByTestId("coordinate-target").textContent()
    )?.trim();
    expect(promptSquare).toMatch(/^[a-h][1-8]$/);
    const fileIndex = "abcdefgh".indexOf(promptSquare![0]!);
    const rankNum = Number(promptSquare![1]);
    const expectedColor = (fileIndex + rankNum) % 2 === 0 ? "light" : "dark";
    await page.getByTestId(`answer-${expectedColor}`).click();
    await expect(page.getByTestId("coordinate-streak")).toHaveText("1");
    await page.getByRole("button", { name: /end session/i }).click();
    await assertNoHorizontalOverflow();

    // Name Square reverse mode
    await page.getByRole("button", { name: /name square/i }).click();
    await assertNoHorizontalOverflow();
    await page.getByRole("button", { name: /start drill/i }).click();
    await expect(page.getByTestId("coordinate-target")).toHaveText("?");

    const highlightedSquare = await page
      .locator('[data-testid="chess-board"] [data-highlight="target"]')
      .getAttribute("data-square");
    expect(highlightedSquare).toMatch(/^[a-h][1-8]$/);
    await page.getByTestId(`coordinate-choice-${highlightedSquare}`).click();
    await expect(page.getByTestId("coordinate-streak")).toHaveText("1");
    await assertNoHorizontalOverflow();
  });
});
