"use client";

import { CalendarClock, CheckCircle2, ClipboardList, Clock, CreditCard, Recycle, Scale, Users } from "lucide-react";
import { BarChartCard, LineChartCard, PieChartCard } from "@/components/dashboard/ChartCards";
import { ErrorState, LoadingState } from "@/components/dashboard/DataState";
import { DataTable, type Column } from "@/components/dashboard/DataTable";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import type { AdminDashboard } from "@/lib/api-types";
import { formatBDT, formatKg } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";

type AreaRow = AdminDashboard["areaWise"][number];
type CenterRow = AdminDashboard["centers"][number];

export function AdminOverview() {
  const { data, error, loading, reload } = useApiResource<AdminDashboard>("/dashboard/admin");

  if (loading) return <LoadingState label="Loading platform overview..." />;
  if (error || !data) return <ErrorState message={error ?? "Could not load the dashboard."} onRetry={reload} />;

  const areaColumns: Column<AreaRow>[] = [
    { header: "Area", cell: (row) => <span className="font-medium text-slate-900">{row.area}</span> },
    { header: "City", cell: (row) => row.city },
    { header: "Requests", cell: (row) => row.requests.toLocaleString("en-BD") },
    { header: "Collected", cell: (row) => formatKg(row.kg) },
  ];

  const centerColumns: Column<CenterRow>[] = [
    { header: "Recycling center", cell: (row) => <span className="font-medium text-slate-900">{row.name}</span> },
    { header: "Records", cell: (row) => row.records.toLocaleString("en-BD") },
    { header: "Processed", cell: (row) => formatKg(row.processedKg) },
    { header: "Recyclable", cell: (row) => <span className="text-emerald-700">{formatKg(row.recyclableKg)}</span> },
    { header: "Recovery rate", cell: (row) => `${row.rate.toFixed(1)}%` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Platform overview" description="Customers, operators, collections, revenue and recycling across EcoCycle." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Customers" value={data.cards.totalCustomers.toLocaleString("en-BD")} icon={Users} tone="sky" />
        <StatCard label="Operators" value={data.cards.totalOperators.toLocaleString("en-BD")} icon={Users} tone="violet" />
        <StatCard label="Total requests" value={data.cards.totalRequests.toLocaleString("en-BD")} icon={ClipboardList} tone="emerald" />
        <StatCard label="Pending approval" value={data.cards.pending.toLocaleString("en-BD")} icon={Clock} tone="amber" />
        <StatCard label="Scheduled" value={data.cards.scheduled.toLocaleString("en-BD")} icon={CalendarClock} tone="sky" />
        <StatCard label="Completed" value={data.cards.completed.toLocaleString("en-BD")} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Waste collected" value={formatKg(data.cards.totalWasteKg)} icon={Scale} tone="emerald" />
        <StatCard label="Recycled (verified)" value={formatKg(data.cards.totalRecycledKg)} icon={Recycle} tone="violet" />
        <StatCard label="Total revenue" value={formatBDT(data.cards.totalRevenue)} icon={CreditCard} tone="slate" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarChartCard title="Requests per month" data={data.monthlyRequests} xKey="month" yKey="requests" label="Requests" />
        <LineChartCard title="Revenue per month (BDT)" data={data.monthlyRevenue} xKey="month" yKey="revenue" label="Revenue" />
        <PieChartCard title="Waste by category" data={data.categories} />
        <PieChartCard title="Recycled vs non-recycled" data={data.recycling} />
        <PieChartCard title="Requests by status" data={data.statusDistribution} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Top areas by requests</h2>
          {data.areaWise.length === 0 ? (
            <div className="p-4">
              <EmptyState icon={ClipboardList} title="No area data yet" description="Area statistics appear once requests are created." />
            </div>
          ) : (
            <DataTable columns={areaColumns} rows={data.areaWise} rowKey={(row) => `${row.area}-${row.city}`} />
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Recycling centers</h2>
          {data.centers.length === 0 ? (
            <div className="p-4">
              <EmptyState icon={Recycle} title="No recycling center data yet" description="Center output appears after operators record processed waste." />
            </div>
          ) : (
            <DataTable columns={centerColumns} rows={data.centers} rowKey={(row) => row.name} />
          )}
        </section>
      </div>
    </div>
  );
}
