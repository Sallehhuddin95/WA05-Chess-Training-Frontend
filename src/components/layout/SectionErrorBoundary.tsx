"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export interface SectionErrorBoundaryProps {
  title?: string;
  children: ReactNode;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
}

export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  public state: SectionErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (process.env.NODE_ENV !== "production") {
      console.error("Section render failure:", error, errorInfo);
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Card className="border-rose-200 bg-rose-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-rose-900">
              <AlertTriangle className="h-5 w-5 text-rose-600" />
              {this.props.title ?? "This training panel hit a problem"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-rose-800">
              We could not render this section right now. Reset the panel to
              continue practicing.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={this.handleReset}
            >
              <RotateCcw className="h-4 w-4" />
              Retry section
            </Button>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}
