import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RequestList } from "@/components/requests/RequestList";

export const metadata: Metadata = { title: "Payments" };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  if (!status) redirect("/dashboard/payments?status=AWAITING_PAYMENT");

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Pay the final fee for collected waste and review your paid receipts. Open a request to make a payment."
      />
      <Suspense fallback={<TableSkeleton />}>
        <RequestList variant="CUSTOMER" apiPath="/requests/my" detailBase="/dashboard/requests" />
      </Suspense>
    </div>
  );
}
