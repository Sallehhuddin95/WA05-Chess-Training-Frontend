import type { Metadata } from "next";
import { SectionErrorBoundary } from "@/components/layout/SectionErrorBoundary";
import { OpeningTrainerView } from "@/features/opening-trainer";

export const metadata: Metadata = {
  title: "Opening Repertoire Trainer",
  description:
    "Guided training for 20 essential White and Black chess openings with automatic opponent replies, hints, and mistake alerts.",
};

interface OpeningsPageProps {
  searchParams: Promise<{ opening?: string }>;
}

export default async function OpeningsDrillPage({
  searchParams,
}: OpeningsPageProps) {
  const params = await searchParams;
  const initialOpeningId =
    typeof params.opening === "string" ? params.opening : undefined;

  return (
    <SectionErrorBoundary title="Opening Trainer error">
      <OpeningTrainerView initialOpeningId={initialOpeningId} />
    </SectionErrorBoundary>
  );
}
