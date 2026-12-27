import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/lib/api-types";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={category.imageUrl}
        alt={`${category.name} waste`}
        loading="lazy"
        className="aspect-[3/2] w-full object-cover"
      />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-base font-semibold text-slate-900">{category.name}</h3>
        <p className="mt-1 line-clamp-3 flex-1 text-sm text-slate-600">{category.description}</p>
        <Link
          href={`/waste-categories#category-${category._id}`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
        >
          Learn more <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
