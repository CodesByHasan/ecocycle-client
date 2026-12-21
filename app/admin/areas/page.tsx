import type { Metadata } from "next";
import { Suspense } from "react";
import { AreaManager } from "@/components/admin/AreaManager";
import { TableSkeleton } from "@/components/dashboard/DataTable";

export const metadata: Metadata = { title: "Areas" };

export default function AdminAreasPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <AreaManager />
    </Suspense>
  );
}
