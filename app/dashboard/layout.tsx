import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function CustomerLayout({ children }: { children: ReactNode }) {
  const user = await requireRole("CUSTOMER");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
