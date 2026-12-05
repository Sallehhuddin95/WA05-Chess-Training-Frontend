"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalRouteError({ reset }: ErrorPageProps) {
  return (
    <div className="mx-auto max-w-lg py-12">
      <Card className="border-rose-200 bg-rose-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-rose-900">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            Something went wrong
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-rose-800">
            We hit an unexpected issue loading this training screen. Your saved
            local progress is safe. Try reloading this view.
          </p>
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            <span>Try again</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
