import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequestList } from "@/components/requests/RequestList";

export const metadata: Metadata = { title: "Assigned requests" };

export default function OperatorRequestsPage() {
  return (
    <div>
      <PageHeader title="Assigned requests" description="Schedule pickups, record collected waste and review the fee for each request assigned to you." />
      <Suspense fallback={<TableSkeleton />}>
        <RequestList variant="OPERATOR" apiPath="/operator/requests" detailBase="/operator/requests" />
      </Suspense>
    </div>
  );
}
