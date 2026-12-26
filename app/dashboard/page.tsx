import type { Metadata } from "next";
import { CustomerOverview } from "@/components/customer/CustomerOverview";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function CustomerDashboardPage() {
  await requireRole("CUSTOMER");
  return <CustomerOverview />;
}
