import Link from "next/link";
import { MapPin } from "lucide-react";
import { CategoryCard } from "@/components/public/CategoryCard";
import { SectionHeading } from "@/components/public/SectionHeading";
import { buttonVariants } from "@/components/ui/button";
import type { Area, Category } from "@/lib/api-types";
import type { PublicList } from "@/lib/public-data";
import { cn } from "@/lib/utils";

export function CategoriesSection({ categories }: { categories: PublicList<Category> }) {
  const shown = categories.data.slice(0, 6);

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Waste we collect" description="Active categories from our live price list." />

        {categories.error ? (
          <p
            role="alert"
            className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-800"
          >
            Categories could not be loaded right now. Please refresh in a moment.
          </p>
        ) : shown.length === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-500">No waste categories are active at the moment.</p>
        ) : (
          <>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((category) => (
                <li key={category._id}>
                  <CategoryCard category={category} />
                </li>
              ))}
            </ul>
            <div className="mt-8 text-center">
              <Link href="/waste-categories" className={buttonVariants({ variant: "outline" })}>
                View all categories
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function ServiceAreasSection({ areas }: { areas: PublicList<Area> }) {
  const byCity = new Map<string, Area[]>();
  areas.data.forEach((area) => byCity.set(area.city, [...(byCity.get(area.city) ?? []), area]));

  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Where we collect" description="Pickups are available in these active service areas." />

        {areas.error ? (
          <p
            role="alert"
            className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-800"
          >
            Service areas could not be loaded right now.
          </p>
        ) : byCity.size === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-500">No service areas are active at the moment.</p>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...byCity.entries()].map(([city, cityAreas]) => (
              <div key={city} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  <MapPin className="size-4 text-emerald-700" aria-hidden="true" /> {city}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {cityAreas.map((area) => (
                    <li
                      key={area._id}
                      className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                    >
                      {area.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function CtaSection({ pickupHref, signedIn }: { pickupHref: string; signedIn: boolean }) {
  return (
    <section className="bg-emerald-600 py-14 text-white">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Ready to recycle the easy way?</h2>
        <p className="mt-2 text-emerald-50">Book your first pickup today.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={pickupHref}
            className={cn(buttonVariants({ size: "lg" }), "h-11 bg-white px-5 text-emerald-800 hover:bg-emerald-50")}
          >
            Request Waste Pickup
          </Link>
          {!signedIn ? (
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 border-white bg-transparent px-5 text-white hover:bg-emerald-700 hover:text-white"
              )}
            >
              Create an account
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
