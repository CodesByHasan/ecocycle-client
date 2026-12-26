import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboardPage() {
  await requireRole("ADMIN");
  return <AdminOverview />;
}
