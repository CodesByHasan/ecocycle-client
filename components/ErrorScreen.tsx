import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface ErrorScreenProps {
  code: string;
  title: string;
  message: string;
  icon: LucideIcon;
  actions: ReactNode;
}

export function ErrorScreen({ code, title, message, icon: Icon, actions }: ErrorScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg shadow-slate-900/5">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-sm font-semibold tracking-wide text-emerald-700">{code}</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">{actions}</div>
      </div>
    </div>
  );
}
