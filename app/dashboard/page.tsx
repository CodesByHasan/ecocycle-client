import type { Metadata } from "next";
import { RoleWelcome } from "@/components/dashboard/RoleWelcome";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function CustomerDashboardPage() {
  const user = await requireRole("CUSTOMER");
  return <RoleWelcome user={user} description="Request waste pickups and track your collections here." />;
}
