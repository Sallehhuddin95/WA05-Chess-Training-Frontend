import type { Metadata } from "next";
import { SectionErrorBoundary } from "@/components/layout/SectionErrorBoundary";
import { getEndgameProgressRefs } from "@/features/endgame-trainer";
import { getOpeningProgressRefs } from "@/features/opening-trainer";
import { ProgressSummaryView } from "@/features/progress";

export const metadata: Metadata = {
  title: "Progress & Session Summary",
  description:
    "Review mastered openings, completed endgames, coordinate drill streaks, and recent training sessions.",
};

export default function ProgressPage() {
  const openings = getOpeningProgressRefs();
  const endgames = getEndgameProgressRefs();

  return (
    <SectionErrorBoundary title="Progress Summary error">
      <ProgressSummaryView openings={openings} endgames={endgames} />
    </SectionErrorBoundary>
  );
}
