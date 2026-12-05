"use client";

import { AlertTriangle, Info, X } from "lucide-react";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function GlobalBanner() {
  const bannerMessage = useAppUiStore((state) => state.bannerMessage);
  const clearBanner = useAppUiStore((state) => state.clearBanner);

  if (!bannerMessage) {
    return null;
  }

  const isError = bannerMessage.severity === "error";
  const isWarning = bannerMessage.severity === "warning";

  return (
    <div
      role="alert"
      className={cn(
        "border-b px-4 py-2.5 text-sm",
        isError && "border-rose-200 bg-rose-50 text-rose-900",
        isWarning && "border-amber-200 bg-amber-50 text-amber-900",
        !isError && !isWarning && "border-stone-200 bg-stone-100 text-stone-900",
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isError || isWarning ? (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{bannerMessage.message}</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Dismiss notification"
          onClick={clearBanner}
          className="h-7 w-7 shrink-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
