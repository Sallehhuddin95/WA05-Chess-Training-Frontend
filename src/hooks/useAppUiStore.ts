"use client";

import { create } from "zustand";
import {
  DEFAULT_BOARD_THEME,
  type BoardThemeName,
} from "@/lib/board-theme-catalog";
import {
  readSavedBoardTheme,
  saveBoardTheme,
} from "@/lib/board-theme-storage";
import type { GlobalBannerMessage } from "@/types/common";

export type { BoardThemeName };

interface AppUiState {
  boardTheme: BoardThemeName;
  hasHydratedBoardTheme: boolean;
  isMobileNavOpen: boolean;
  bannerMessage: GlobalBannerMessage | null;
  hydrateBoardTheme: () => void;
  setBoardTheme: (theme: BoardThemeName) => void;
  setMobileNavOpen: (isOpen: boolean) => void;
  showBanner: (severity: GlobalBannerMessage["severity"], message: string) => void;
  clearBanner: () => void;
}

export const useAppUiStore = create<AppUiState>((set) => ({
  boardTheme: DEFAULT_BOARD_THEME,
  hasHydratedBoardTheme: false,
  isMobileNavOpen: false,
  bannerMessage: null,
  hydrateBoardTheme: () =>
    set({
      boardTheme: readSavedBoardTheme(),
      hasHydratedBoardTheme: true,
    }),
  setBoardTheme: (boardTheme) => {
    saveBoardTheme(boardTheme);
    set({ boardTheme, hasHydratedBoardTheme: true });
  },
  setMobileNavOpen: (isMobileNavOpen) => set({ isMobileNavOpen }),
  showBanner: (severity, message) =>
    set({
      bannerMessage: {
        id: `${Date.now()}`,
        severity,
        message,
      },
    }),
  clearBanner: () => set({ bannerMessage: null }),
}));
