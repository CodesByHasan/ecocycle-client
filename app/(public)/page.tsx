import Link from "next/link";
import { Footer } from "@/components/landing/Footer";
import { Navbar } from "@/components/landing/Navbar";
import { buttonVariants } from "@/components/ui/button";
import { getSessionUser } from "@/lib/session";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const user = await getSessionUser();
  const pickupHref = user?.role === "CUSTOMER" ? "/dashboard/request-pickup" : "/login";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Turn your waste into a cleaner city.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Request a pickup, track every step and see how much of your waste gets recycled.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={pickupHref} className={cn(buttonVariants({ size: "lg" }), "h-11 bg-emerald-600 px-5 text-white hover:bg-emerald-700")}>
              Request Waste Pickup
            </Link>
            <Link href="/services" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5")}>
              Explore Services
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
