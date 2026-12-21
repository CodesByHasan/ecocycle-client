import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequestList } from "@/components/requests/RequestList";

export const metadata: Metadata = { title: "Collection requests" };

export default function AdminRequestsPage() {
  return (
    <div>
      <PageHeader title="Collection requests" description="Review new requests, assign operators and follow every collection." />
      <Suspense fallback={<TableSkeleton />}>
        <RequestList variant="ADMIN" apiPath="/admin/requests" detailBase="/admin/requests" />
      </Suspense>
    </div>
  );
}
