"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { clearTokenCache } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";
import { ROLE_LABELS, profilePathForRole, type AppRole } from "@/lib/roles";

export interface MenuUser {
  name: string;
  email: string;
  image: string | null;
  role: AppRole;
}

export function UserMenu({ user }: { user: MenuUser }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await authClient.signOut();
    clearTokenCache();
    toast.success("Signed out.");
    router.replace("/login");
    router.refresh();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-2.5 pl-1 text-sm hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex size-7 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-xs font-semibold text-white">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="size-full object-cover" />
          ) : (
            getInitials(user.name)
          )}
        </span>
        <span className="hidden max-w-28 truncate font-medium text-slate-800 sm:block">{user.name}</span>
        <ChevronDown className="size-3.5 text-slate-500" aria-hidden="true" />
      </button>

      {open ? (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
          <div className="my-1 h-px bg-slate-100" />
          <Link
            href={profilePathForRole(user.role)}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            <UserRound className="size-4" aria-hidden="true" /> Profile
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="size-4" aria-hidden="true" /> Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
