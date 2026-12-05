"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  Flame,
  Grid3X3,
  Target,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { useTrainingProgress } from "../hooks/useTrainingProgress";
import { computeProgressMetrics } from "../services/progress-storage";
import type { CatalogProgressItemRef } from "../types/progress";

export interface TrainingHubViewProps {
  openings: CatalogProgressItemRef[];
  endgames: CatalogProgressItemRef[];
}

export function TrainingHubView({ openings, endgames }: TrainingHubViewProps) {
  const { progress } = useTrainingProgress();
  const metrics = computeProgressMetrics(progress, openings.length, endgames.length);

  const nextOpening =
    openings.find((item) => !progress.openingProgress[item.id]?.isMastered) ??
    openings[0];

  const nextEndgame =
    endgames.find((item) => !progress.endgameProgress[item.id]?.isMastered) ??
    endgames[0];

  const openingPercent =
    metrics.totalOpenings > 0
      ? Math.round((metrics.openingsMastered / metrics.totalOpenings) * 100)
      : 0;

  const endgamePercent =
    metrics.totalEndgames > 0
      ? Math.round((metrics.endgamesMastered / metrics.totalEndgames) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <Badge variant="default">Interactive Chess Training</Badge>
            <h1 className="text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">
              Master openings, board vision, and core endgames
            </h1>
            <p className="text-sm text-stone-600 sm:text-base">
              Practice 20 essential White and Black openings step by step, sharpen
              blindfold coordinate recall, and convert classic checkmate and rook
              endgames.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button isAsChild size="lg">
              <Link href="/drills/openings">
                <BookOpen className="h-4 w-4" />
                <span>Start Opening Drill</span>
              </Link>
            </Button>
            <Button isAsChild variant="outline" size="lg">
              <Link href="/drills/coordinates">
                <Compass className="h-4 w-4" />
                <span>Coordinate Vision</span>
              </Link>
            </Button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-stone-500">
              <span>Overall Accuracy</span>
              <Target className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </div>
            <p
              data-testid="hub-overall-accuracy"
              className="mt-2 text-2xl font-bold text-stone-950"
            >
              {metrics.overallAccuracy}%
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              {metrics.totalSessionsCompleted} completed drill
              {metrics.totalSessionsCompleted === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-stone-500">
              <span>Openings Mastered</span>
              <BookOpen className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </div>
            <p
              data-testid="hub-openings-mastered"
              className="mt-2 text-2xl font-bold text-stone-950"
            >
              {metrics.openingsMastered} / {metrics.totalOpenings}
            </p>
            <Progress value={openingPercent} className="mt-2 h-1.5" />
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-stone-500">
              <span>Endgames Mastered</span>
              <Crown className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            </div>
            <p
              data-testid="hub-endgames-mastered"
              className="mt-2 text-2xl font-bold text-stone-950"
            >
              {metrics.endgamesMastered} / {metrics.totalEndgames}
            </p>
            <Progress value={endgamePercent} className="mt-2 h-1.5" />
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-stone-500">
              <span>Best Vision Streak</span>
              <Flame className="h-4 w-4 text-amber-600" aria-hidden="true" />
            </div>
            <p
              data-testid="hub-best-streak"
              className="mt-2 text-2xl font-bold text-stone-950"
            >
              {progress.coordinateStats.bestStreak}
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              Best 60s score: {progress.coordinateStats.bestScoreIn60s}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="training-modes-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="training-modes-heading"
            className="text-lg font-semibold text-stone-950"
          >
            Training Modules
          </h2>
          <Link
            href="/progress"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            <span>View full progress</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="default">20 Core Lines</Badge>
                <span className="text-xs font-medium text-stone-500">
                  10 White / 10 Black
                </span>
              </div>
              <CardTitle className="mt-2 flex items-center gap-2 text-lg">
                <BookOpen className="h-5 w-5 text-emerald-700" />
                Opening Repertoire Trainer
              </CardTitle>
              <CardDescription>
                Guided drill mode where the opponent plays automatically and you
                execute main-line responses with hints and blunder alerts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {nextOpening ? (
                <div className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-stone-500">
                    Recommended next:{" "}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {nextOpening.title} ({nextOpening.tag})
                  </span>
                </div>
              ) : null}
            </CardContent>
            <CardFooter>
              <Button isAsChild className="w-full">
                <Link
                  href={
                    nextOpening
                      ? `/drills/openings?opening=${nextOpening.id}`
                      : "/drills/openings"
                  }
                >
                  <span>Practice Openings</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="warning">Blindfold Ready</Badge>
                <span className="text-xs font-medium text-stone-500">
                  Timer & Streak
                </span>
              </div>
              <CardTitle className="mt-2 flex items-center gap-2 text-lg">
                <Compass className="h-5 w-5 text-emerald-700" />
                Board Coordinate & Vision Drill
              </CardTitle>
              <CardDescription>
                Locate algebraic squares quickly from White or Black perspective.
                Hide rank and file labels to train true blindfold board vision.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-700">
                Accuracy across sessions:{" "}
                <span className="font-semibold text-stone-950">
                  {metrics.coordinateAccuracy}%
                </span>{" "}
                ({progress.coordinateStats.totalCorrect}/
                {progress.coordinateStats.totalAttempts} squares)
              </div>
            </CardContent>
            <CardFooter>
              <Button isAsChild variant="secondary" className="w-full">
                <Link href="/drills/coordinates">
                  <span>Start Vision Drill</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="success">8 Classic Positions</Badge>
                <span className="text-xs font-medium text-stone-500">
                  Mates, Pawns, Lucena, Philidor
                </span>
              </div>
              <CardTitle className="mt-2 flex items-center gap-2 text-lg">
                <Crown className="h-5 w-5 text-emerald-700" />
                Endgame Fundamentals Drill
              </CardTitle>
              <CardDescription>
                Convert King + Queen, King + Rook, Two Rooks, pawn opposition,
                Lucena bridge, and Philidor third-rank defense positions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {nextEndgame ? (
                <div className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-stone-500">
                    Recommended next:{" "}
                  </span>
                  <span className="font-semibold text-stone-900">
                    {nextEndgame.title}
                  </span>
                </div>
              ) : null}
            </CardContent>
            <CardFooter>
              <Button isAsChild variant="secondary" className="w-full">
                <Link
                  href={
                    nextEndgame
                      ? `/drills/endgames?endgame=${nextEndgame.id}`
                      : "/drills/endgames"
                  }
                >
                  <span>Practice Endgames</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="outline">Free Analysis</Badge>
                <span className="text-xs font-medium text-stone-500">
                  History & FEN
                </span>
              </div>
              <CardTitle className="mt-2 flex items-center gap-2 text-lg">
                <Grid3X3 className="h-5 w-5 text-emerald-700" />
                Interactive Practice Board
              </CardTitle>
              <CardDescription>
                Explore any line with full legal move checks, step back and
                forward through history, flip orientation, and load custom FENs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-700">
                Supports castling, en passant, pawn promotion, and checkmate
                detection.
              </div>
            </CardContent>
            <CardFooter>
              <Button isAsChild variant="outline" className="w-full">
                <Link href="/board">
                  <span>Open Practice Board</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {progress.recentSessions.length > 0 ? (
        <section aria-labelledby="recent-activity-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="recent-activity-heading"
              className="text-lg font-semibold text-stone-950"
            >
              Recent Sessions
            </h2>
            <Link
              href="/progress"
              className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
            >
              See all
            </Link>
          </div>
          <Card>
            <CardContent className="divide-y divide-stone-100 p-0">
              {progress.recentSessions.slice(0, 4).map((session) => (
                <div
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Trophy
                      className="h-4 w-4 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-900">
                        {session.title}
                      </p>
                      <p className="text-xs text-stone-500">{session.details}</p>
                    </div>
                  </div>
                  <Badge
                    variant={session.accuracy >= 85 ? "success" : "secondary"}
                  >
                    {session.accuracy}% accuracy
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  );
}
