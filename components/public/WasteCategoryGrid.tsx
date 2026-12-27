"use client";

import Link from "next/link";
import { useState } from "react";
import { Dialog } from "@/components/dashboard/Dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Category } from "@/lib/api-types";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

export function WasteCategoryGrid({ categories, pickupHref }: { categories: Category[]; pickupHref: string }) {
  const [selected, setSelected] = useState<Category | null>(null);

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li
            key={category._id}
            id={`category-${category._id}`}
            className="flex scroll-mt-24 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={category.imageUrl}
              alt={`${category.name} waste`}
              loading="lazy"
              className="aspect-[3/2] w-full object-cover"
            />
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-900">{category.name}</h2>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {formatBDT(category.pricePerKg)} / kg
                </span>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-slate-600">{category.description}</p>
              <p className="mt-2 line-clamp-2 flex-1 text-xs text-slate-500">
                <span className="font-medium text-slate-700">Accepted: </span>
                {category.acceptedExamples.join(", ") || "See details"}
              </p>
              <div className="mt-4 flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setSelected(category)}>
                  View details
                </Button>
                <Link
                  href={pickupHref}
                  className={cn(buttonVariants({ size: "sm" }), "bg-emerald-600 text-white hover:bg-emerald-700")}
                >
                  Request Pickup
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {selected ? (
        <Dialog title={selected.name} description={`${formatBDT(selected.pricePerKg)} per kg`} onClose={() => setSelected(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={selected.imageUrl}
            alt={`${selected.name} waste`}
            className="aspect-[3/2] w-full rounded-lg object-cover"
          />
          <p className="mt-4 text-sm text-slate-700">{selected.description}</p>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">Examples of accepted waste</h3>
          {selected.acceptedExamples.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {selected.acceptedExamples.map((example) => (
                <li key={example} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                  {example}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-slate-500">See the description above.</p>
          )}
          <Link
            href={pickupHref}
            className={cn(buttonVariants(), "mt-6 w-full bg-emerald-600 text-white hover:bg-emerald-700")}
          >
            Request Pickup
          </Link>
        </Dialog>
      ) : null}
    </>
  );
}
