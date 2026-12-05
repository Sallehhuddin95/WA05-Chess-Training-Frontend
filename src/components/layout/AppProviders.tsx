"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createAppQueryClient } from "@/lib/query-client";
import { useAppUiStore } from "@/hooks/useAppUiStore";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const showBanner = useAppUiStore((state) => state.showBanner);
  const hydrateBoardTheme = useAppUiStore((state) => state.hydrateBoardTheme);

  useEffect(() => {
    hydrateBoardTheme();
  }, [hydrateBoardTheme]);

  const [queryClient] = useState(() =>
    createAppQueryClient({
      onError: (message) => {
        showBanner("error", message);
      },
    }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
