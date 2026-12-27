import type { Metadata } from "next";
import { SectionHeading } from "@/components/public/SectionHeading";
import { WasteCategoryGrid } from "@/components/public/WasteCategoryGrid";
import { pickupHref } from "@/lib/pickup";
import { loadCategories } from "@/lib/public-data";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Waste categories" };

export default async function WasteCategoriesPage() {
  const [user, categories] = await Promise.all([getSessionUser(), loadCategories()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        title="Waste categories"
        description="Everything we collect, with the price per kg and examples of accepted waste."
      />

      <div className="mt-10">
        {categories.error ? (
          <p
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-800"
          >
            Categories could not be loaded right now. Please refresh in a moment.
          </p>
        ) : categories.data.length === 0 ? (
          <p className="text-center text-sm text-slate-500">No waste categories are active at the moment.</p>
        ) : (
          <WasteCategoryGrid categories={categories.data} pickupHref={pickupHref(user)} />
        )}
      </div>
    </div>
  );
}
