import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentHistory } from "@/components/customer/PaymentHistory";
import { TableSkeleton } from "@/components/dashboard/DataTable";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <PaymentHistory />
    </Suspense>
  );
}
