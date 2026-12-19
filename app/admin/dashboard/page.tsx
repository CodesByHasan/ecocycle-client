import type { Metadata } from "next";
import { RoleWelcome } from "@/components/dashboard/RoleWelcome";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboardPage() {
  const user = await requireRole("ADMIN");
  return <RoleWelcome user={user} description="Manage categories, areas, operators and all collection requests." />;
}
