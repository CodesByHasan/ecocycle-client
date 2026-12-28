import Image from "next/image";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HeroSection({ pickupHref }: { pickupHref: string }) {
  return (
    <section className="bg-gradient-to-b from-emerald-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <Reveal>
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
        </Reveal>
        <Reveal delay={0.1} className="relative mx-auto w-full max-w-md lg:max-w-lg">
          <Image
            src="/hero-banner.webp"
            alt="Sorted recycling bins for plastic, paper and glass beneath a recycling symbol"
            width={1200}
            height={900}
            priority
            sizes="(min-width: 1024px) 512px, (min-width: 640px) 448px, 100vw"
            className="h-auto w-full rounded-3xl shadow-sm ring-1 ring-emerald-200"
          />
        </Reveal>
      </div>
    </section>
  );
}
