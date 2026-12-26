import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentSuccess } from "@/components/customer/PaymentSuccess";
import { LoadingState } from "@/components/dashboard/DataState";

export const metadata: Metadata = { title: "Payment status" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingState label="Confirming your payment..." />}>
      <PaymentSuccess />
    </Suspense>
  );
}
