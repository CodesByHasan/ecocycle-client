import type { Metadata } from "next";
import { AdminRequestDetail } from "@/components/admin/AdminRequestDetail";

export const metadata: Metadata = { title: "Request details" };

export default async function AdminRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminRequestDetail id={id} />;
}
