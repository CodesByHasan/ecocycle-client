import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RecyclingList } from "@/components/operator/RecyclingList";

export const metadata: Metadata = { title: "Recycling" };

export default function OperatorRecyclingPage() {
  return (
    <div>
      <PageHeader title="Waste sorting and recycling" description="After a request is paid, record how each category was processed." />
      <Suspense fallback={<TableSkeleton />}>
        <RecyclingList />
      </Suspense>
    </div>
  );
}
