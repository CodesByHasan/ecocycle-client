"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

/** In-shell error state for dashboards: the sidebar and header stay usable. */
export function RouteError({ reset }: { reset: () => void }) {
  return (
    <div
      role="alert"
      className="mx-auto mt-10 max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm"
    >
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <TriangleAlert className="size-6" aria-hidden="true" />
      </span>
      <p className="mt-4 text-sm font-semibold tracking-wide text-rose-600">500</p>
      <h1 className="mt-1 text-lg font-bold text-slate-900">Something went wrong</h1>
      <p className="mt-2 text-sm text-slate-500">
        This page could not be displayed. Try again, or return to the home page.
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button onClick={reset} className="bg-emerald-600 text-white hover:bg-emerald-700">
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
