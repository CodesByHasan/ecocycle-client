import type { Metadata } from "next";
import { CustomerRequestDetail } from "@/components/customer/CustomerRequestDetail";

export const metadata: Metadata = { title: "Request details" };

export default async function MyRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerRequestDetail id={id} />;
}
