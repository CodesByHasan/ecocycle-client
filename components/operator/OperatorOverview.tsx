"use client";

import Link from "next/link";
import { Bell, CalendarClock, CheckCircle2, Inbox, Package, Scale } from "lucide-react";
import { BarChartCard, PieChartCard } from "@/components/dashboard/ChartCards";
import { ErrorState, LoadingState } from "@/components/dashboard/DataState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { RequestStatusBadge } from "@/components/requests/RequestBadges";
import { buttonVariants } from "@/components/ui/button";
import type { OperatorDashboard } from "@/lib/api-types";
import { formatKg } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";

export function OperatorOverview() {
  const { data, error, loading, reload } = useApiResource<OperatorDashboard>("/dashboard/operator");

  if (loading) return <LoadingState label="Loading your dashboard..." />;
  if (error || !data) return <ErrorState message={error ?? "Could not load your dashboard."} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Your assigned pickups, collections and recycling progress."
        actions={
          <>
            <Link href="/operator/requests" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Assigned requests
            </Link>
            <Link href="/operator/recycling" className={buttonVariants({ size: "sm" })}>
              Recycling
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total assigned" value={data.cards.totalAssigned} icon={Inbox} tone="emerald" />
        <StatCard label="New assigned" value={data.cards.newAssigned} icon={Bell} tone="sky" />
        <StatCard label="Scheduled" value={data.cards.scheduled} icon={CalendarClock} tone="violet" />
        <StatCard label="Collected" value={data.cards.collected} icon={Package} tone="amber" />
        <StatCard label="Completed" value={data.cards.completed} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Total collected" value={formatKg(data.cards.totalCollectedKg)} icon={Scale} tone="slate" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChartCard title="Requests in the last 6 months" data={data.monthly} xKey="month" yKey="requests" label="Requests" />
        <PieChartCard title="Collected waste by category" data={data.categories} />
      </div>

      {data.statusOverview.length > 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Assigned requests by status</h2>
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
    </div>
  );
}
