import { ROLE_LABELS } from "@/lib/roles";
import type { SessionUser } from "@/lib/session";

export function RoleWelcome({ user, description }: { user: SessionUser; description: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome, {user.name}</h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Signed in as</p>
        <p className="mt-2 text-base font-semibold text-slate-900">{ROLE_LABELS[user.role]}</p>
        <p className="text-sm text-slate-500">{user.email}</p>
      </div>
    </div>
  );
}
