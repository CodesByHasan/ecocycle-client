import type { Metadata } from "next";
import { OperatorOverview } from "@/components/operator/OperatorOverview";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Operator dashboard" };

export default async function OperatorDashboardPage() {
  await requireRole("OPERATOR");
  return <OperatorOverview />;
}
