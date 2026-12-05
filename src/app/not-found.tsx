import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Card>
        <CardHeader>
          <CardTitle>Page not found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-stone-600">
            That training route does not exist. Return to the Training Hub to
            pick a drill.
          </p>
          <Button isAsChild>
            <Link href="/">Back to Training Hub</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
