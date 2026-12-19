import type { Metadata } from "next";
import { RoleWelcome } from "@/components/dashboard/RoleWelcome";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Operator dashboard" };

export default async function OperatorDashboardPage() {
  const user = await requireRole("OPERATOR");
  return <RoleWelcome user={user} description="Manage the collection requests assigned to you." />;
}
