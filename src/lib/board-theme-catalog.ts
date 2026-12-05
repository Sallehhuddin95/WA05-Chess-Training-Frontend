import { z } from "zod";

export const BOARD_THEME_NAMES = [
  "walnut",
  "emerald",
  "tournament",
  "ocean",
  "sandstone",
  "slate",
] as const;

export type BoardThemeName = (typeof BOARD_THEME_NAMES)[number];

export const DEFAULT_BOARD_THEME: BoardThemeName = "walnut";

export const boardThemeSchema = z.enum(BOARD_THEME_NAMES);

export interface BoardThemeDefinition {
  id: BoardThemeName;
  label: string;
  description: string;
  lightHex: string;
  darkHex: string;
  lightClass: string;
  darkClass: string;
  lightLabelClass: string;
  darkLabelClass: string;
}

export const BOARD_THEMES: readonly BoardThemeDefinition[] = [
  {
    id: "walnut",
    label: "Walnut",
    description: "Classic warm wood grain contrast",
    lightHex: "#f0d9b5",
    darkHex: "#b58863",
    lightClass: "bg-[#f0d9b5]",
    darkClass: "bg-[#b58863]",
    lightLabelClass: "text-[#7a5430]",
    darkLabelClass: "text-[#f8ebd5]",
  },
  {
    id: "emerald",
    label: "Emerald",
    description: "Rich emerald green and soft ivory",
    lightHex: "#e8f3ec",
    darkHex: "#2f7a57",
    lightClass: "bg-[#e8f3ec]",
    darkClass: "bg-[#2f7a57]",
    lightLabelClass: "text-[#235c41]",
    darkLabelClass: "text-[#eef7f1]",
  },
  {
    id: "tournament",
    label: "Green",
    description: "Traditional tournament green",
    lightHex: "#eeeed2",
    darkHex: "#769656",
    lightClass: "bg-[#eeeed2]",
    darkClass: "bg-[#769656]",
    lightLabelClass: "text-[#516d36]",
    darkLabelClass: "text-[#f6f7e8]",
  },
  {
    id: "ocean",
    label: "Ocean",
    description: "Crisp blue and cool frost",
    lightHex: "#e4eef7",
    darkHex: "#4a76a8",
    lightClass: "bg-[#e4eef7]",
    darkClass: "bg-[#4a76a8]",
    lightLabelClass: "text-[#355a84]",
    darkLabelClass: "text-[#eff5fb]",
  },
  {
    id: "sandstone",
    label: "Sand",
    description: "Warm desert sandstone and gold",
    lightHex: "#f6eee0",
    darkHex: "#b9935a",
    lightClass: "bg-[#f6eee0]",
    darkClass: "bg-[#b9935a]",
    lightLabelClass: "text-[#7b5d31]",
    darkLabelClass: "text-[#faf4e9]",
  },
  {
    id: "slate",
    label: "Slate",
    description: "Neutral slate gray for focused study",
    lightHex: "#e2e8f0",
    darkHex: "#64748b",
    lightClass: "bg-[#e2e8f0]",
    darkClass: "bg-[#64748b]",
    lightLabelClass: "text-[#334155]",
    darkLabelClass: "text-[#f8fafc]",
  },
] as const;

export const BOARD_THEME_MAP: Record<BoardThemeName, BoardThemeDefinition> =
  BOARD_THEMES.reduce(
    (acc, theme) => {
      acc[theme.id] = theme;
      return acc;
    },
    {} as Record<BoardThemeName, BoardThemeDefinition>,
  );
