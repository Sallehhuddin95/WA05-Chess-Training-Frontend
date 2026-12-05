import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

interface CreateAppQueryClientOptions {
  onError?: (message: string) => void;
}

function toSafeUserMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return "Something went wrong while updating training data. Please try again.";
}

export function createAppQueryClient(
  options: CreateAppQueryClientOptions = {},
): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        options.onError?.(toSafeUserMessage(error));
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        options.onError?.(toSafeUserMessage(error));
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
