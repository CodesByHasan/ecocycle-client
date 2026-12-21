import type { Metadata } from "next";
import { OperatorDetail } from "@/components/admin/OperatorDetail";

export const metadata: Metadata = { title: "Operator details" };

export default async function AdminOperatorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorDetail id={id} />;
}
