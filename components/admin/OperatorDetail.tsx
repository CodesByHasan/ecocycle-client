"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ActiveBadge } from "@/components/dashboard/Badges";
import { ErrorState } from "@/components/dashboard/DataState";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import type { OperatorDetailData } from "@/lib/api-types";
import { formatDate, formatKg } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";
import { REQUEST_STATUS_LABELS } from "@/lib/request-ui";
import type { RequestStatus } from "@/lib/api-types";

export function OperatorDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useApiResource<OperatorDetailData>(`/admin/operators/${id}`);

  if (loading) return <TableSkeleton rows={4} />;
  if (error || !data) return <ErrorState message={error ?? "Operator not found."} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <Link href="/admin/operators" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to operators
      </Link>

      <PageHeader
        title={data.name}
        description={`${data.email} · ${data.phone ?? "No phone"} · Joined ${formatDate(data.createdAt)}`}
        actions={
          <>
            <ActiveBadge active={data.status === "ACTIVE"} />
            <Link href={`/admin/requests?operatorId=${data._id}`} className={buttonVariants({ variant: "outline" })}>
              View assigned requests
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Assigned requests</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{data.stats.totalAssigned}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Waste collected</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatKg(data.stats.totalCollectedKg)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Active jobs</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {(data.stats.byStatus.APPROVED ?? 0) + (data.stats.byStatus.SCHEDULED ?? 0)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Requests by status</h2>
        {Object.keys(data.stats.byStatus).length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No requests assigned yet.</p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {Object.entries(data.stats.byStatus).map(([status, count]) => (
              <li key={status} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span className="text-slate-600">{REQUEST_STATUS_LABELS[status as RequestStatus] ?? status}</span>
                <span className="font-semibold text-slate-900">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
