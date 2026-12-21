import type { Metadata } from "next";
import { Suspense } from "react";
import { OperatorManager } from "@/components/admin/OperatorManager";
import { TableSkeleton } from "@/components/dashboard/DataTable";

export const metadata: Metadata = { title: "Operators" };

export default function AdminOperatorsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <OperatorManager />
    </Suspense>
  );
}
