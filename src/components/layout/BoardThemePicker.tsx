"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import {
  BOARD_THEMES,
  BOARD_THEME_MAP,
  type BoardThemeName,
} from "@/lib/board-theme-catalog";
import { cn } from "@/lib/cn";

export interface BoardThemePickerProps {
  variant?: "compact" | "inline";
  className?: string;
  testId?: string;
}

function BoardSwatch({
  lightHex,
  darkHex,
  size = "sm",
}: {
  lightHex: string;
  darkHex: string;
  size?: "sm" | "md";
}) {
  const dimensions = size === "md" ? "h-5 w-5" : "h-4 w-4";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-[3px] border border-stone-900/20",
        dimensions,
      )}
    >
      <span style={{ backgroundColor: lightHex }} />
      <span style={{ backgroundColor: darkHex }} />
      <span style={{ backgroundColor: darkHex }} />
      <span style={{ backgroundColor: lightHex }} />
    </span>
  );
}

export function BoardThemePicker({
  variant = "compact",
  className,
  testId,
}: BoardThemePickerProps) {
  const boardTheme = useAppUiStore((state) => state.boardTheme);
  const setBoardTheme = useAppUiStore((state) => state.setBoardTheme);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeTheme = BOARD_THEME_MAP[boardTheme];

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent): void => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectTheme = (themeId: BoardThemeName): void => {
    setBoardTheme(themeId);
    setIsOpen(false);
  };

  if (variant === "inline") {
    return (
      <div
        data-testid={testId ?? "board-theme-picker-inline"}
        role="group"
        aria-label="Board color theme"
        className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}
      >
        {BOARD_THEMES.map((theme) => {
          const isSelected = boardTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleSelectTheme(theme.id)}
              aria-pressed={isSelected}
              className={cn(
                "flex min-w-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer",
                isSelected
                  ? "border-emerald-700 bg-emerald-50 text-emerald-950"
                  : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
              )}
            >
              <BoardSwatch lightHex={theme.lightHex} darkHex={theme.darkHex} />
              <span className="truncate">{theme.label}</span>
              {isSelected ? (
                <Check
                  className="ml-auto h-3.5 w-3.5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid={testId ?? "board-theme-picker-compact"}
      className={cn("relative", className)}
    >
      <button
        type="button"
        aria-label={`Board color: ${activeTheme.label}`}
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2.5 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer"
      >
        <BoardSwatch
          lightHex={activeTheme.lightHex}
          darkHex={activeTheme.darkHex}
        />
        <span className="hidden whitespace-nowrap sm:inline">
          {activeTheme.label}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-stone-500 transition-transform",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          role="group"
          aria-label="Choose board color theme"
          className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-stone-200 bg-white p-2 shadow-lg"
        >
          <p className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Board Color
          </p>
          <div className="space-y-1">
            {BOARD_THEMES.map((theme) => {
              const isSelected = boardTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleSelectTheme(theme.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                    isSelected
                      ? "bg-emerald-50 text-emerald-950"
                      : "text-stone-700 hover:bg-stone-100",
                  )}
                >
                  <BoardSwatch
                    lightHex={theme.lightHex}
                    darkHex={theme.darkHex}
                    size="md"
                  />
                  <span className="min-w-0 flex-1 truncate">{theme.label}</span>
                  {isSelected ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
