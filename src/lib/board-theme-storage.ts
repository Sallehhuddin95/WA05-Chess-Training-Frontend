import {
  BOARD_THEME_NAMES,
  DEFAULT_BOARD_THEME,
  boardThemeSchema,
  type BoardThemeName,
} from "./board-theme-catalog";
import { readValidatedStorage, writeValidatedStorage } from "./local-storage";

export const BOARD_THEME_STORAGE_KEY = "chess-trainer:board-theme:v1";

export function readSavedBoardTheme(): BoardThemeName {
  const result = readValidatedStorage(BOARD_THEME_STORAGE_KEY, boardThemeSchema);
  if (result.status === "ok" && result.data) {
    return result.data;
  }
  return DEFAULT_BOARD_THEME;
}

export function saveBoardTheme(theme: BoardThemeName): boolean {
  const result = writeValidatedStorage(
    BOARD_THEME_STORAGE_KEY,
    theme,
    boardThemeSchema,
  );
  return result.isOk;
}

export function isValidBoardTheme(value: unknown): value is BoardThemeName {
  return (
    typeof value === "string" &&
    (BOARD_THEME_NAMES as readonly string[]).includes(value)
  );
}
