import type { Metadata } from "next";
import { SectionErrorBoundary } from "@/components/layout/SectionErrorBoundary";
import { CoordinateDrillView } from "@/features/coordinate-drill";

export const metadata: Metadata = {
  title: "Coordinate & Vision Drill",
  description:
    "Drill algebraic square recognition from White or Black perspectives with blindfold mode, timer, and streak tracking.",
};

export default function CoordinatesDrillPage() {
  return (
    <SectionErrorBoundary title="Coordinate Drill error">
      <CoordinateDrillView />
    </SectionErrorBoundary>
  );
}
