import type { Metadata } from "next";
import { SectionErrorBoundary } from "@/components/layout/SectionErrorBoundary";
import { getEndgameProgressRefs } from "@/features/endgame-trainer";
import { getOpeningProgressRefs } from "@/features/opening-trainer";
import { TrainingHubView } from "@/features/progress";

export const metadata: Metadata = {
  title: "Training Hub",
  description:
    "Overview of your chess opening mastery, endgame progress, and board coordinate vision streaks.",
};

export default function HomePage() {
  const openings = getOpeningProgressRefs();
  const endgames = getEndgameProgressRefs();

  return (
    <SectionErrorBoundary title="Training Hub error">
      <TrainingHubView openings={openings} endgames={endgames} />
    </SectionErrorBoundary>
  );
}
