"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppUiStore } from "@/hooks/useAppUiStore";
import {
  clearTrainingProgress,
  createEmptyProgress,
  getTrainingProgress,
  saveCoordinateSession,
  saveEndgameResult,
  saveOpeningResult,
} from "../services/progress-storage";
import type {
  ProgressLoadState,
  RecordCoordinateSessionPayload,
  RecordEndgameResultPayload,
  RecordOpeningResultPayload,
} from "../types/progress";

export const PROGRESS_QUERY_KEY = ["progress", "summary"] as const;

export function useTrainingProgress() {
  const queryClient = useQueryClient();
  const showBanner = useAppUiStore((state) => state.showBanner);

  const progressQuery = useQuery<ProgressLoadState>({
    queryKey: PROGRESS_QUERY_KEY,
    queryFn: getTrainingProgress,
  });

  useEffect(() => {
    if (progressQuery.data?.warningMessage) {
      showBanner("warning", progressQuery.data.warningMessage);
    }
  }, [progressQuery.data?.warningMessage, showBanner]);

  const handleSuccess = (result: ProgressLoadState): void => {
    queryClient.setQueryData(PROGRESS_QUERY_KEY, result);
    if (result.warningMessage) {
      showBanner("warning", result.warningMessage);
    }
  };

  const coordinateMutation = useMutation({
    mutationFn: (payload: RecordCoordinateSessionPayload) =>
      saveCoordinateSession(payload),
    onSuccess: handleSuccess,
  });

  const openingMutation = useMutation({
    mutationFn: (payload: RecordOpeningResultPayload) =>
      saveOpeningResult(payload),
    onSuccess: handleSuccess,
  });

  const endgameMutation = useMutation({
    mutationFn: (payload: RecordEndgameResultPayload) =>
      saveEndgameResult(payload),
    onSuccess: handleSuccess,
  });

  const resetMutation = useMutation({
    mutationFn: clearTrainingProgress,
    onSuccess: handleSuccess,
  });

  return {
    progress: progressQuery.data?.progress ?? createEmptyProgress(),
    warningMessage: progressQuery.data?.warningMessage ?? null,
    isLoading: progressQuery.isLoading,
    hasError: progressQuery.isError,
    recordCoordinateSession: coordinateMutation.mutateAsync,
    recordOpeningResult: openingMutation.mutateAsync,
    recordEndgameResult: endgameMutation.mutateAsync,
    resetProgress: resetMutation.mutateAsync,
    isSaving:
      coordinateMutation.isPending ||
      openingMutation.isPending ||
      endgameMutation.isPending ||
      resetMutation.isPending,
  };
}
