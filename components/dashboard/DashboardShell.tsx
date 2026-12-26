import Link from "next/link";
import type { ReactNode } from "react";
import { Recycle } from "lucide-react";
import { UserMenu } from "@/components/landing/UserMenu";
import type { SessionUser } from "@/lib/session";
import { ROLE_LABELS } from "@/lib/roles";
import { NotificationBell } from "./NotificationBell";
import { SidebarNav } from "./SidebarNav";

export function DashboardShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-slate-900">
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Recycle className="size-4.5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">EcoCycle</span>
            <span className="ml-1 hidden rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 sm:inline">
              {ROLE_LABELS[user.role]}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <NotificationBell role={user.role} />
            <UserMenu user={{ name: user.name, email: user.email, image: user.image, role: user.role }} />
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row">
        <aside className="border-b border-slate-200 bg-white px-3 py-2 lg:min-h-[calc(100vh-4rem)] lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0 lg:p-4">
          <SidebarNav role={user.role} />
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
