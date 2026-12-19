"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorScreen
      code="500"
      icon={TriangleAlert}
      title="Something went wrong"
      message="An unexpected error occurred on our side. Please try again in a moment."
      actions={
        <>
          <Button onClick={reset} className="bg-emerald-600 text-white hover:bg-emerald-700">
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </>
      }
    />
  );
}
