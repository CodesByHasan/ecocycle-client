import type { Metadata } from "next";
import { OperatorRequestDetail } from "@/components/operator/OperatorRequestDetail";

export const metadata: Metadata = { title: "Request details" };

export default async function OperatorRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorRequestDetail id={id} />;
}
