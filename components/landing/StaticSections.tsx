import {
  CalendarCheck,
  ClipboardCheck,
  CreditCard,
  Leaf,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
  UserCheck,
} from "lucide-react";
import { SectionHeading } from "@/components/public/SectionHeading";

const WHY = [
  {
    icon: Truck,
    title: "Doorstep pickup",
    text: "Book a collection from your address in a few steps. No trips to a drop-off point.",
  },
  {
    icon: Scale,
    title: "Fair, weight-based pricing",
    text: "You are charged from the actual weight we record, at the price shown when you booked.",
  },
  {
    icon: CreditCard,
    title: "Secure online payment",
    text: "Pay in BDT by card. Every payment is verified by our server before it counts.",
  },
  {
    icon: ClipboardCheck,
    title: "Track every step",
    text: "Follow your request from approval to collection and see a clear status timeline.",
  },
  {
    icon: ShieldCheck,
    title: "Verified recycling records",
    text: "See how much of each category was recycled and which center received it.",
  },
  {
    icon: Leaf,
    title: "A cleaner community",
    text: "Sorted waste means more material is recycled and less ends up in the wrong place.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Why choose EcoCycle?"
          description="Collection that is simple for you and transparent from start to finish."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: ClipboardCheck,
    title: "Submit a request",
    text: "Choose your waste categories, estimate the weight and pick a date.",
  },
  { icon: UserCheck, title: "Admin approves", text: "We review your request and assign an operator to your pickup." },
  { icon: Truck, title: "Operator collects", text: "The operator confirms the time, collects the waste and weighs it." },
  { icon: CreditCard, title: "Pay the fee", text: "Pay the final collection fee online, based on the actual weight." },
  {
    icon: Recycle,
    title: "Sorted and recycled",
    text: "Your waste is sorted and sent for recycling. You see the results.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="How it works" description="Five clear steps from request to recycling." />
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative flex flex-col items-center text-center">
              <span className="relative flex size-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                <Icon className="size-7" aria-hidden="true" />
                <span className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full bg-white text-xs font-bold text-emerald-700 ring-2 ring-emerald-600">
                  {index + 1}
                </span>
              </span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const TIPS = [
  {
    title: "Rinse and dry",
    text: "Food residue contaminates recyclables. A quick rinse keeps plastic, glass and metal recyclable.",
  },
  {
    title: "Separate materials",
    text: "Keep paper, plastic, glass and metal apart so each stream can be reprocessed cleanly.",
  },
  {
    title: "Handle e-waste separately",
    text: "Chargers, cables and old phones contain materials that need special handling. Never bin them with general waste.",
  },
  {
    title: "Reduce and reuse first",
    text: "The cleanest waste is waste never created: refill, repair and reuse before you recycle.",
  },
];

export function AwarenessSection() {
  return (
    <section className="bg-emerald-900 py-16 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Recycling starts at home</h2>
          <p className="mt-3 text-emerald-100">
            Plastic, paper, glass and metal can all be reprocessed into new materials, but only when they are collected
            clean and sorted.
          </p>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TIPS.map((tip) => (
            <li key={tip.title} className="rounded-xl bg-emerald-800/60 p-5 ring-1 ring-emerald-700">
              <h3 className="text-base font-semibold">{tip.title}</h3>
              <p className="mt-1 text-sm text-emerald-100">{tip.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const FAQ = [
  {
    q: "What can I request a pickup for?",
    a: "Any active waste category shown on the Waste Categories page. You can select several categories in one request.",
  },
  {
    q: "How is the collection fee calculated?",
    a: "The estimated fee uses your estimated weight. After collection, the final fee is the actual weight multiplied by the price per kg saved on your request.",
  },
  {
    q: "Can I cancel a request?",
    a: "Yes, while it is Requested, Approved or Scheduled. Once collection has started it cannot be cancelled.",
  },
  {
    q: "How do I pay?",
    a: "After collection the final fee appears on your request. Pay online by card in BDT. Failed or cancelled payments can be retried.",
  },
  {
    q: "Where do you collect?",
    a: "In the active service areas listed above. The pickup form only offers areas we currently serve.",
  },
];

export function FaqSection() {
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Frequently asked questions" />
        <div className="mt-8 space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm open:ring-1 open:ring-emerald-200"
            >
              <summary className="cursor-pointer list-none text-sm font-semibold text-slate-900 marker:hidden">
                {item.q}
              </summary>
              <p className="mt-2 text-sm text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServicePromise() {
  return (
    <p className="mt-6 inline-flex items-center gap-2 text-sm text-slate-500">
      <CalendarCheck className="size-4" aria-hidden="true" /> Three pickup time slots every day, confirmed by your
      operator.
    </p>
  );
}
