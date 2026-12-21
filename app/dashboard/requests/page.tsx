import type { Metadata } from "next";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequestList } from "@/components/requests/RequestList";

export const metadata: Metadata = { title: "My requests" };

export default function MyRequestsPage() {
  return (
    <div>
      <PageHeader title="My collection requests" description="Search by request number, filter by status and open a request to follow its progress." />
      <Suspense fallback={<TableSkeleton />}>
        <RequestList variant="CUSTOMER" apiPath="/requests/my" detailBase="/dashboard/requests" />
      </Suspense>
    </div>
  );
}
