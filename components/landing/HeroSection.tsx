import Link from "next/link";
import { Leaf, Recycle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BINS = [
  { label: "Plastic", color: "bg-sky-600" },
  { label: "Paper", color: "bg-amber-500" },
  { label: "Glass", color: "bg-emerald-600" },
];

/** A drawn banner: sorted bins under the recycling symbol (replace with a photo at public/hero.jpg if you prefer). */
function HeroBanner() {
  return (
    <div
      role="img"
      aria-label="Illustration of sorted recycling bins under a recycling symbol"
      className="relative mx-auto w-full max-w-md rounded-3xl bg-gradient-to-br from-emerald-100 to-emerald-50 p-8 shadow-sm ring-1 ring-emerald-200"
    >
      <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-200">
        <Recycle className="size-16" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <div className="mt-8 grid grid-cols-3 gap-4" aria-hidden="true">
        {BINS.map((bin) => (
          <div key={bin.label} className="flex flex-col items-center">
            <div className={cn("h-2.5 w-[110%] rounded-t-md", bin.color, "brightness-90")} />
            <div
              className={cn(
                "flex h-24 w-full items-center justify-center rounded-b-lg text-xs font-semibold text-white",
                bin.color
              )}
            >
              {bin.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroSection({ pickupHref }: { pickupHref: string }) {
  return (
    <section className="bg-gradient-to-b from-emerald-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Leaf className="size-3.5" aria-hidden="true" /> Smart waste collection and recycling
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Turn your waste into a cleaner city.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Request a doorstep pickup, pay only for what we weigh, and see exactly how much of your waste is recycled.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={pickupHref}
              className={cn(buttonVariants({ size: "lg" }), "h-11 bg-emerald-600 px-5 text-white hover:bg-emerald-700")}
            >
              Request Waste Pickup
            </Link>
            <Link href="/services" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5")}>
              Explore Services
            </Link>
          </div>
        </div>
        <HeroBanner />
      </div>
    </section>
  );
}
