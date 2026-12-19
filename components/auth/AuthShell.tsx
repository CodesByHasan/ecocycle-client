import Link from "next/link";
import { Recycle } from "lucide-react";
import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link href="/" className="mb-6 flex items-center gap-2.5 rounded-lg text-slate-900 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
          <Recycle className="size-5" aria-hidden="true" />
        </span>
        <span className="text-xl font-bold tracking-tight">EcoCycle</span>
      </Link>
      {children}
    </div>
  );
}
