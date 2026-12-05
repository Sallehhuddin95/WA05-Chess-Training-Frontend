import { beforeEach, describe, expect, it } from "vitest";
import {
  BOARD_THEMES,
  DEFAULT_BOARD_THEME,
} from "@/lib/board-theme-catalog";
import {
  BOARD_THEME_STORAGE_KEY,
  readSavedBoardTheme,
  saveBoardTheme,
} from "@/lib/board-theme-storage";

describe("board-theme-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns default walnut theme when no theme has been saved", () => {
    expect(readSavedBoardTheme()).toBe(DEFAULT_BOARD_THEME);
  });

  it("persists and restores every supported board theme", () => {
    for (const theme of BOARD_THEMES) {
      const didSave = saveBoardTheme(theme.id);
      expect(didSave).toBe(true);
      expect(readSavedBoardTheme()).toBe(theme.id);
    }
  });

  it("falls back safely to walnut when storage contains an unknown theme or malformed JSON", () => {
    window.localStorage.setItem(
      BOARD_THEME_STORAGE_KEY,
      JSON.stringify("non-existent-theme"),
    );
    expect(readSavedBoardTheme()).toBe(DEFAULT_BOARD_THEME);

    window.localStorage.setItem(BOARD_THEME_STORAGE_KEY, "{broken-json");
    expect(readSavedBoardTheme()).toBe(DEFAULT_BOARD_THEME);
  });
});
