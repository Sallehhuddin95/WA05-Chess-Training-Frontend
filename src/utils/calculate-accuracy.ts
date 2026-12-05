export function calculateAccuracy(correctCount: number, totalAttempts: number): number {
  if (totalAttempts <= 0) {
    return 0;
  }
  const boundedCorrect = Math.max(0, Math.min(correctCount, totalAttempts));
  return Math.round((boundedCorrect / totalAttempts) * 100);
}
