import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentCancelled } from "@/components/customer/PaymentCancelled";
import { LoadingState } from "@/components/dashboard/DataState";

export const metadata: Metadata = { title: "Checkout closed" };

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <PaymentCancelled />
    </Suspense>
  );
}
