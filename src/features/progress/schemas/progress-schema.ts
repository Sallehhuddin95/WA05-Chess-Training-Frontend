import { z } from "zod";

export const coordinateStatsSchema = z.object({
  sessionsCompleted: z.number().int().min(0),
  totalAttempts: z.number().int().min(0),
  totalCorrect: z.number().int().min(0),
  bestStreak: z.number().int().min(0),
  bestScoreIn60s: z.number().int().min(0),
  lastPlayedAt: z.string().nullable(),
});

export const itemProgressSchema = z.object({
  itemId: z.string().min(1),
  attempts: z.number().int().min(0),
  completions: z.number().int().min(0),
  bestAccuracy: z.number().min(0).max(100),
  isMastered: z.boolean(),
  lastPlayedAt: z.string().nullable(),
});

export const sessionLogEntrySchema = z.object({
  id: z.string().min(1),
  mode: z.enum(["coordinate", "opening", "endgame"]),
  itemId: z.string().min(1),
  title: z.string().min(1),
  accuracy: z.number().min(0).max(100),
  completedAt: z.string().min(1),
  details: z.string(),
});

export const trainingProgressSchema = z.object({
  version: z.literal(1),
  coordinateStats: coordinateStatsSchema,
  openingProgress: z.record(z.string(), itemProgressSchema),
  endgameProgress: z.record(z.string(), itemProgressSchema),
  recentSessions: z.array(sessionLogEntrySchema).max(20),
});
