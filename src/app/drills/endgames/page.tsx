import type { Metadata } from "next";
import { SectionErrorBoundary } from "@/components/layout/SectionErrorBoundary";
import { EndgameTrainerView } from "@/features/endgame-trainer";

export const metadata: Metadata = {
  title: "Endgame Fundamentals Drill",
  description:
    "Practice essential checkmates, king and pawn opposition, and classic Lucena and Philidor rook endgames.",
};

interface EndgamesPageProps {
  searchParams: Promise<{ endgame?: string }>;
}

export default async function EndgamesDrillPage({
  searchParams,
}: EndgamesPageProps) {
  const params = await searchParams;
  const initialEndgameId =
    typeof params.endgame === "string" ? params.endgame : undefined;

  return (
    <SectionErrorBoundary title="Endgame Trainer error">
      <EndgameTrainerView initialEndgameId={initialEndgameId} />
    </SectionErrorBoundary>
  );
}
