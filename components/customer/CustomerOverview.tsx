"use client";

import Link from "next/link";
import { CalendarClock, CheckCircle2, ClipboardList, Clock, CreditCard, Scale } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/dashboard/DataState";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { RequestStatusBadge } from "@/components/requests/RequestBadges";
import { buttonVariants } from "@/components/ui/button";
import type { CustomerDashboard } from "@/lib/api-types";
import { formatBDT, formatDateOnly, formatDateTime, formatKg } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";

export function CustomerOverview() {
  const { data, error, loading, reload } = useApiResource<CustomerDashboard>("/dashboard/customer");

  if (loading) return <LoadingState label="Loading your dashboard..." />;
  if (error || !data) return <ErrorState message={error ?? "Could not load your dashboard."} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Track your pickups, collected waste and payments."
        actions={
          <Link href="/dashboard/request-pickup" className={buttonVariants({ size: "sm" })}>
            Request pickup
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total requests" value={data.cards.totalRequests} icon={ClipboardList} tone="emerald" />
        <StatCard label="Pending" value={data.cards.pending} icon={Clock} tone="amber" />
        <StatCard label="Scheduled" value={data.cards.scheduled} icon={CalendarClock} tone="sky" />
        <StatCard label="Completed collections" value={data.cards.completedCollections} icon={CheckCircle2} tone="violet" />
        <StatCard label="Total waste collected" value={formatKg(data.cards.totalWasteKg)} icon={Scale} tone="emerald" />
        <StatCard label="Total paid" value={formatBDT(data.cards.totalPaid)} icon={CreditCard} tone="slate" />
      </div>

      {data.statusOverview.length > 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Requests by status</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.statusOverview.map((row) => (
              <span key={row.status} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs">
                <RequestStatusBadge status={row.status} />
                <span className="font-semibold text-slate-700">{row.count}</span>
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Recent requests</h2>
          <Link href="/dashboard/requests" className="text-sm font-medium text-emerald-700 hover:underline">
            View all
          </Link>
        </div>

        {data.recent.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No requests yet"
            description="Request your first waste pickup and it will show up here."
            action={
              <Link href="/dashboard/request-pickup" className={buttonVariants({ size: "sm" })}>
                Request pickup
              </Link>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <ul className="divide-y divide-slate-100">
              {data.recent.map((row) => (
                <li key={row._id}>
                  <Link href={`/dashboard/requests/${row._id}`} className="flex flex-col gap-2 px-4 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-slate-900">{row.requestNumber}</p>
                      <p className="mt-0.5 truncate text-sm text-slate-600">{row.categories.join(", ")}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Pickup {formatDateOnly(row.pickup.preferredDate)} · {row.pickup.areaName} · requested {formatDateTime(row.createdAt)}
                      </p>
                    </div>
                    <RequestStatusBadge status={row.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
