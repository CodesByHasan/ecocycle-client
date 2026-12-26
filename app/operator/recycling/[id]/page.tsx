import type { Metadata } from "next";
import { RecyclingDetail } from "@/components/operator/RecyclingDetail";

export const metadata: Metadata = { title: "Recycling details" };

export default async function OperatorRecyclingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RecyclingDetail id={id} />;
}
