import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/Alert";
import type { MoveFeedback } from "../types/board";

export interface MoveFeedbackBannerProps {
  feedback: MoveFeedback;
}

export function MoveFeedbackBanner({ feedback }: MoveFeedbackBannerProps) {
  const variant =
    feedback.status === "correct" || feedback.status === "complete"
      ? "success"
      : feedback.status === "blunder"
        ? "destructive"
        : feedback.status === "info"
          ? "warning"
          : "default";

  const Icon =
    feedback.status === "complete"
      ? Trophy
      : feedback.status === "correct"
        ? CheckCircle2
        : feedback.status === "blunder"
          ? AlertTriangle
          : feedback.status === "info"
            ? Sparkles
            : Info;

  return (
    <Alert variant={variant} data-testid="move-feedback" data-status={feedback.status}>
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <AlertTitle>{feedback.title}</AlertTitle>
          <AlertDescription>{feedback.detail}</AlertDescription>
        </div>
      </div>
    </Alert>
  );
}
