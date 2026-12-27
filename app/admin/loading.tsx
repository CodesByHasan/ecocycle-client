import { TableSkeleton } from "@/components/dashboard/DataTable";

export default function Loading() {
  return <TableSkeleton rows={5} />;
}
