import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { TableSkeleton } from "@/components/dashboard/DataTable";

export const metadata: Metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <CategoryManager />
    </Suspense>
  );
}
