import Link from "next/link";
import { Mail, MapPin, Recycle } from "lucide-react";
import { loadCategories } from "@/lib/public-data";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Waste Categories" },
  { href: "/assistant", label: "AI Assistant" },
];

const SOCIAL_LINKS = [
  { href: "https://github.com/CodesByHasan", label: "GitHub" },
  { href: "https://www.linkedin.com/in/mehedi-m-hasan", label: "LinkedIn" },
];

export async function Footer() {
  const { data: categories } = await loadCategories();
  const categoryLinks = categories.slice(0, 5);
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-white">
              <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600">
                <Recycle className="size-4.5" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight">EcoCycle</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Smart waste collection and recycling for households and businesses. Request a pickup, track it, and see
              how your waste is recycled.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">Quick links</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">Waste categories</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {categoryLinks.length > 0 ? (
                <>
                  {categoryLinks.map((category) => (
                    <li key={category._id}>
                      <Link href={`/waste-categories#category-${category._id}`} className="hover:text-white">
                        {category.name}
                      </Link>
                    </li>
                  ))}
                  {categories.length > categoryLinks.length ? (
                    <li>
                      <Link href="/waste-categories" className="font-medium text-emerald-400 hover:text-emerald-300">
                        View all categories
                      </Link>
                    </li>
                  ) : null}
                </>
              ) : (
                <li>
                  <Link href="/waste-categories" className="hover:text-white">
                    View waste categories
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="size-4" aria-hidden="true" /> <a href="mailto:hasanmh9988770@gmail.com" className="hover:text-white">hasanmh9988770@gmail.com</a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4" aria-hidden="true" /> Dhaka, Bangladesh
              </li>
            </ul>
            <ul className="mt-4 flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noreferrer" className="rounded-full border border-slate-700 px-3 py-1 text-xs hover:border-slate-500 hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} EcoCycle. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-slate-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-300">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
