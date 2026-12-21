import type { Metadata } from "next";
import { RequestPickupForm } from "@/components/customer/RequestPickupForm";
import { PageHeader } from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "Request pickup" };

export default function RequestPickupPage() {
  return (
    <div>
      <PageHeader title="Request waste pickup" description="Choose your waste, tell us where to collect it and review the estimated fee." />
      <RequestPickupForm />
    </div>
  );
}
