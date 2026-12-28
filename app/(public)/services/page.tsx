import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, Layers, Recycle, Scale, Truck, Waypoints } from "lucide-react";
import { ServicePromise } from "@/components/landing/StaticSections";
import { SectionHeading } from "@/components/public/SectionHeading";
import { buttonVariants } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import { pickupHref } from "@/lib/pickup";
import { loadCategories } from "@/lib/public-data";
import { getSessionUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Services" };

const SERVICES = [
  {
    icon: Truck,
    title: "Doorstep waste pickup",
    text: "An operator collects your waste from your address on the date and time slot you choose.",
  },
  {
    icon: Layers,
    title: "Multi-category collection",
    text: "Hand over plastic, paper, glass, metal and more in a single request.",
  },
  {
    icon: Scale,
    title: "On-site weighing",
    text: "Waste is weighed at pickup and your final fee is calculated from the real weight.",
  },
  {
    icon: Recycle,
    title: "Sorting and recycling",
    text: "Each category is sorted and sent to a recycling center, with the results shared with you.",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    text: "Pay the final fee by card in BDT, with failed payments safely retryable.",
  },
  {
    icon: Waypoints,
    title: "Live request tracking",
    text: "A status timeline shows exactly where your request is, from approval to recycling.",
  },
];

export default async function ServicesPage() {
  const [user, categories] = await Promise.all([getSessionUser(), loadCategories()]);
  const href = pickupHref(user);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        title="Our services"
        description="Everything you need to get rid of waste responsibly, handled for you."
      />

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
            <Link href={href} className="mt-4 text-sm font-semibold text-emerald-700 hover:underline">
              Request pickup
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-16">
        <SectionHeading
          title="Waste we collect"
          description="Available collection services come straight from our live categories."
        />
        {categories.error ? (
          <p
            role="alert"
            className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-800"
          >
            Categories could not be loaded right now.
          </p>
        ) : categories.data.length === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-500">No waste categories are active at the moment.</p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.data.map((category) => (
              <li
                key={category._id}
                className="flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={category.imageUrl}
                  alt=""
                  loading="lazy"
                  className="size-16 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900">{category.name}</h3>
                  <p className="text-sm font-medium text-emerald-700">{formatBDT(category.pricePerKg)} / kg</p>
                  <p className="truncate text-xs text-slate-500">{category.acceptedExamples.join(", ")}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 text-center">
          <Link
            href={href}
            className={cn(buttonVariants({ size: "lg" }), "h-11 bg-emerald-600 px-6 text-white hover:bg-emerald-700")}
          >
            Request Pickup
          </Link>
          <div>
            <ServicePromise />
          </div>
        </div>
      </section>
    </div>
  );
}
