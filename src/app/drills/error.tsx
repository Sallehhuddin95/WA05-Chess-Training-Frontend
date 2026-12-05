"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

interface DrillsErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DrillsRouteError({ reset }: DrillsErrorPageProps) {
  return (
    <div className="mx-auto max-w-lg py-10">
      <Card className="border-rose-200 bg-rose-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-rose-900">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            Drill could not be loaded
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-rose-800">
            This chess drill ran into an unexpected error. Reset the drill or
            return to the Training Hub.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              <span>Retry drill</span>
            </Button>
            <Button isAsChild variant="secondary">
              <Link href="/">Back to Training Hub</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
