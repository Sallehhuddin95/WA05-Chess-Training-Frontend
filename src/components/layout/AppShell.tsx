"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Crown,
  Grid3X3,
  LayoutDashboard,
  Menu,
  Trophy,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { BoardThemePicker } from "@/components/layout/BoardThemePicker";
import { GlobalBanner } from "@/components/layout/GlobalBanner";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import { cn } from "@/lib/cn";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Training Hub", shortLabel: "Hub", icon: LayoutDashboard },
  { href: "/board", label: "Practice Board", shortLabel: "Board", icon: Grid3X3 },
  {
    href: "/drills/coordinates",
    label: "Coordinates",
    shortLabel: "Vision",
    icon: Compass,
  },
  {
    href: "/drills/openings",
    label: "Openings",
    shortLabel: "Openings",
    icon: BookOpen,
  },
  {
    href: "/drills/endgames",
    label: "Endgames",
    shortLabel: "Endgames",
    icon: Crown,
  },
  { href: "/progress", label: "Progress", shortLabel: "Progress", icon: Trophy },
];

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isMobileNavOpen = useAppUiStore((state) => state.isMobileNavOpen);
  const setMobileNavOpen = useAppUiStore((state) => state.setMobileNavOpen);

  const isRouteActive = (href: string): boolean => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-md text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-xs">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block whitespace-nowrap text-sm font-bold tracking-tight sm:text-base">
                Chess Drill Studio
              </span>
              <span className="hidden whitespace-nowrap text-xs text-stone-500 xl:block">
                Openings, Vision & Endgames
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                    isActive
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-950",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <BoardThemePicker variant="compact" testId="header-board-theme-picker" />

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileNavOpen}
              onClick={() => setMobileNavOpen(!isMobileNavOpen)}
              className="lg:hidden"
            >
              {isMobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {isMobileNavOpen ? (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-stone-200 bg-white px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-w-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium",
                      isActive
                        ? "bg-emerald-50 text-emerald-800"
                        : "text-stone-700 hover:bg-stone-100",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 space-y-2 border-t border-stone-100 pt-3">
              <span className="block text-xs font-semibold uppercase tracking-wide text-stone-500">
                Board color
              </span>
              <BoardThemePicker
                variant="inline"
                testId="mobile-board-theme-picker"
              />
            </div>
          </nav>
        ) : null}
      </header>

      <GlobalBanner />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Chess Drill Studio: interactive board, opening lines, and endgame drills.</p>
          <p>Progress is stored locally in your browser.</p>
        </div>
      </footer>
    </div>
  );
}
