"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Progress } from "@/components/ui/Progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { useTrainingProgress } from "../hooks/useTrainingProgress";
import { computeProgressMetrics } from "../services/progress-storage";
import type { CatalogProgressItemRef } from "../types/progress";

export interface ProgressSummaryViewProps {
  openings: CatalogProgressItemRef[];
  endgames: CatalogProgressItemRef[];
}

export function ProgressSummaryView({
  openings,
  endgames,
}: ProgressSummaryViewProps) {
  const { progress, resetProgress, isSaving } = useTrainingProgress();
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  const metrics = computeProgressMetrics(
    progress,
    openings.length,
    endgames.length,
  );

  const openingPercent =
    metrics.totalOpenings > 0
      ? Math.round((metrics.openingsMastered / metrics.totalOpenings) * 100)
      : 0;
  const endgamePercent =
    metrics.totalEndgames > 0
      ? Math.round((metrics.endgamesMastered / metrics.totalEndgames) * 100)
      : 0;

  const handleConfirmReset = async (): Promise<void> => {
    await resetProgress();
    setIsResetDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-950">
            Progress & Session Summary
          </h1>
          <p className="text-sm text-stone-600">
            Track mastered openings, completed endgames, and coordinate drill
            streaks stored locally in your browser.
          </p>
        </div>

        <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <RotateCcw className="h-4 w-4" />
              <span>Reset local progress</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset all saved training progress?</DialogTitle>
              <DialogDescription>
                This clears your mastered openings, endgame completions,
                coordinate streaks, and recent session history from this browser.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsResetDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isSaving}
                onClick={handleConfirmReset}
              >
                Reset progress
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Overall Accuracy</span>
              <Target className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </CardDescription>
            <CardTitle
              data-testid="progress-overall-accuracy"
              className="text-2xl"
            >
              {metrics.overallAccuracy}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-stone-500">
              Across {metrics.totalSessionsCompleted} completed sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Openings Mastered</span>
              <Trophy className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </CardDescription>
            <CardTitle
              data-testid="progress-openings-mastered"
              className="text-2xl"
            >
              {metrics.openingsMastered} / {metrics.totalOpenings}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <Progress value={openingPercent} />
            <p className="text-xs text-stone-500">
              {metrics.openingsCompleted} completed at least once
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Endgames Mastered</span>
              <Trophy className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </CardDescription>
            <CardTitle
              data-testid="progress-endgames-mastered"
              className="text-2xl"
            >
              {metrics.endgamesMastered} / {metrics.totalEndgames}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <Progress value={endgamePercent} />
            <p className="text-xs text-stone-500">
              {metrics.endgamesCompleted} completed at least once
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Coordinate Vision</span>
              <Flame className="h-4 w-4 text-amber-600" aria-hidden="true" />
            </CardDescription>
            <CardTitle className="text-2xl">
              {progress.coordinateStats.bestStreak} streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-stone-500">
              {metrics.coordinateAccuracy}% accuracy ({progress.coordinateStats.sessionsCompleted}{" "}
              runs)
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="openings">
        <TabsList>
          <TabsTrigger value="openings">
            Openings ({metrics.openingsMastered}/{metrics.totalOpenings})
          </TabsTrigger>
          <TabsTrigger value="endgames">
            Endgames ({metrics.endgamesMastered}/{metrics.totalEndgames})
          </TabsTrigger>
          <TabsTrigger value="sessions">
            Recent Sessions ({progress.recentSessions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="openings">
          <Card>
            <CardHeader>
              <CardTitle>20 Core Openings Mastery</CardTitle>
              <CardDescription>
                Complete an opening line with at least 85% accuracy and zero hints
                to earn Mastered status.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2.5 sm:grid-cols-2">
              {openings.map((item) => {
                const record = progress.openingProgress[item.id];
                const isMastered = Boolean(record?.isMastered);
                const isCompleted = Boolean(record && record.completions > 0);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isMastered ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-4 w-4 shrink-0 text-stone-300"
                            aria-hidden="true"
                          />
                        )}
                        <p className="truncate text-sm font-medium text-stone-900">
                          {item.title}
                        </p>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-6">
                        <Badge
                          variant={
                            item.side === "black" ? "blackSide" : "whiteSide"
                          }
                        >
                          {item.side === "black" ? "Black" : "White"}
                        </Badge>
                        <span className="text-xs text-stone-500">{item.tag}</span>
                        {record ? (
                          <span className="text-xs font-medium text-stone-700">
                            Best: {record.bestAccuracy}%
                          </span>
                        ) : (
                          <span className="text-xs text-stone-400">
                            Not started
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      isAsChild
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                    >
                      <Link href={`/drills/openings?opening=${item.id}`}>
                        {isMastered
                          ? "Review"
                          : isCompleted
                            ? "Master"
                            : "Drill"}
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="endgames">
          <Card>
            <CardHeader>
              <CardTitle>Endgame Fundamentals Mastery</CardTitle>
              <CardDescription>
                Finish an endgame drill with at most one mistake and zero hints
                to earn Mastered status.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2.5 sm:grid-cols-2">
              {endgames.map((item) => {
                const record = progress.endgameProgress[item.id];
                const isMastered = Boolean(record?.isMastered);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50/70 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isMastered ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-4 w-4 shrink-0 text-stone-300"
                            aria-hidden="true"
                          />
                        )}
                        <p className="truncate text-sm font-medium text-stone-900">
                          {item.title}
                        </p>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 pl-6">
                        <Badge variant="secondary">{item.tag}</Badge>
                        {record ? (
                          <span className="text-xs font-medium text-stone-700">
                            Best: {record.bestAccuracy}%
                          </span>
                        ) : (
                          <span className="text-xs text-stone-400">
                            Not started
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      isAsChild
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                    >
                      <Link href={`/drills/endgames?endgame=${item.id}`}>
                        {isMastered ? "Review" : "Practice"}
                      </Link>
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <CardTitle>Recent Drill History</CardTitle>
              <CardDescription>
                Up to your 20 most recent completed coordinate, opening, and
                endgame sessions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {progress.recentSessions.length === 0 ? (
                <div className="rounded-lg border border-dashed border-stone-300 p-8 text-center">
                  <Clock
                    className="mx-auto h-8 w-8 text-stone-400"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-sm font-medium text-stone-900">
                    No completed sessions yet
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    Finish a coordinate run, opening line, or endgame drill to
                    log your first result.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <Button isAsChild size="sm">
                      <Link href="/drills/coordinates">Coordinate Drill</Link>
                    </Button>
                    <Button isAsChild variant="outline" size="sm">
                      <Link href="/drills/openings">Opening Trainer</Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {progress.recentSessions.map((session) => (
                    <li
                      key={session.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="capitalize">
                            {session.mode}
                          </Badge>
                          <span className="text-sm font-medium text-stone-900">
                            {session.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {session.details}
                        </p>
                      </div>
                      <Badge
                        variant={
                          session.accuracy >= 85 ? "success" : "secondary"
                        }
                      >
                        {session.accuracy}%
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
