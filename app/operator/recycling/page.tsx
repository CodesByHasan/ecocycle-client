import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequestList } from "@/components/requests/RequestList";

export const metadata: Metadata = { title: "Recycling processing" };

export default async function OperatorRecyclingPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  if (!status) redirect("/operator/recycling?status=PAID");

  return (
    <div>
      <PageHeader
        title="Recycling processing"
        description="Open paid requests to record recycled and non-recycled weights, then review completed recycling."
      />
      <Suspense fallback={<TableSkeleton />}>
        <RequestList variant="OPERATOR" apiPath="/operator/requests" detailBase="/operator/requests" />
      </Suspense>
    </div>
  );
}
