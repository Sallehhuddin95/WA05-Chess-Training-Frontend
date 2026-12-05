import type { Metadata } from "next";
import { SectionErrorBoundary } from "@/components/layout/SectionErrorBoundary";
import { PracticeBoardView } from "@/features/chess-board";

export const metadata: Metadata = {
  title: "Practice Board",
  description:
    "Interactive legal-move chessboard with history stepping, board flip, and custom FEN loader.",
};

export default function BoardPage() {
  return (
    <SectionErrorBoundary title="Practice Board error">
      <PracticeBoardView />
    </SectionErrorBoundary>
  );
}
