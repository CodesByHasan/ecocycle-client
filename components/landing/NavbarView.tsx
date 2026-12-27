"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Recycle, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { dashboardPathForRole } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { UserMenu, type MenuUser } from "./UserMenu";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/assistant", label: "AI Assistant" },
];

export function NavbarView({ user }: { user: MenuUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = user ? [...LINKS, { href: dashboardPathForRole(user.role), label: "Dashboard" }] : LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-slate-900">
          <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Recycle className="size-4.5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">EcoCycle</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                pathname === link.href && "bg-emerald-50 text-emerald-700"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className={buttonVariants({ variant: "outline" })}>
                Login
              </Link>
              <Link href="/register" className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav aria-label="Mobile" className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100",
                    pathname === link.href && "bg-emerald-50 text-emerald-700"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {!user ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/login" className={buttonVariants({ variant: "outline" })}>
                Login
              </Link>
              <Link href="/register" className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
                Register
              </Link>
            </div>
          ) : null}
        </nav>
      ) : null}
    </header>
  );
}
