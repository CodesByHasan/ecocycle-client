"use client";

import Link from "next/link";
import { ClipboardList, X } from "lucide-react";
import type { Column } from "@/components/dashboard/DataTable";
import { FilterBar, FilterDate, FilterSelect } from "@/components/dashboard/ListFilters";
import { ListView } from "@/components/dashboard/ListView";
import { buttonVariants } from "@/components/ui/button";
import type { RequestListItem } from "@/lib/api-types";
import { formatBDT, formatDate, formatDateOnly, formatKg } from "@/lib/format";
import { useApiList, useListQuery, useSearchInput } from "@/lib/list-query";
import { PAYMENT_STATUS_OPTIONS, REQUEST_STATUS_OPTIONS, SORT_OPTIONS } from "@/lib/request-ui";
import { PaymentStatusBadge, RequestStatusBadge } from "./RequestBadges";

interface Props {
  variant: "CUSTOMER" | "OPERATOR" | "ADMIN";
  apiPath: string;
  detailBase: string;
}

export function RequestList({ variant, apiPath, detailBase }: Props) {
  const { params, queryString, update, clear } = useListQuery();
  const [search, setSearch] = useSearchInput(params.search ?? "", update);
  const list = useApiList<RequestListItem>(apiPath, queryString);

  const staff = variant !== "CUSTOMER";

  const columns: Column<RequestListItem>[] = [
    {
      header: "Request",
      cell: (row) => (
        <div>
          <Link href={`${detailBase}/${row._id}`} className="font-mono text-xs font-semibold text-slate-900 hover:text-emerald-700 hover:underline">
            {row.requestNumber}
          </Link>
          <p className="text-xs text-slate-500">{formatDate(row.createdAt)}</p>
        </div>
      ),
    },
    ...(staff
      ? [{ header: "Customer", cell: (row: RequestListItem) => <div><p className="font-medium text-slate-800">{row.customer.name}</p><p className="text-xs text-slate-500">{row.customer.phone ?? ""}</p></div> }]
      : []),
    { header: "Categories", cell: (row) => <span className="text-xs text-slate-700">{row.categories.join(", ")}</span> },
    ...(variant === "ADMIN" ? [{ header: "Operator", cell: (row: RequestListItem) => row.operator?.name ?? <span className="text-slate-400">Unassigned</span> }] : []),
    {
      header: "Pickup",
      cell: (row) => (
        <div className="text-xs">
          <p className="text-slate-800">{row.pickup.areaName}, {row.pickup.city}</p>
          <p className="text-slate-500">{formatDateOnly(row.schedule?.date ?? row.pickup.preferredDate)}</p>
        </div>
      ),
    },
    {
      header: "Weight / fee",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{formatBDT(row.finalFee ?? row.estimatedFee)}</p>
          <p className="text-slate-500">{row.finalFee === null ? "estimated · " : "final · "}{formatKg(row.totalActualKg ?? row.totalEstimatedKg)}</p>
        </div>
      ),
    },
    {
      header: "Status",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-1.5 lg:justify-start">
          <RequestStatusBadge status={row.status} />
          {variant === "ADMIN" ? <PaymentStatusBadge status={row.paymentStatus} /> : null}
        </div>
      ),
    },
    {
      header: "Details",
      className: "text-right",
      cell: (row) => (
        <Link href={`${detailBase}/${row._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          View
        </Link>
      ),
    },
  ];

  return (
    <div>
      <FilterBar
        search={{
          label: "Search",
          placeholder: staff ? "Request number or customer name" : "Request number",
          value: search,
          onChange: setSearch,
        }}
        onClear={() => {
          setSearch("");
          clear();
        }}
      >
        <FilterSelect label="Status" value={params.status ?? ""} allLabel="All statuses" options={REQUEST_STATUS_OPTIONS} onChange={(value) => update({ status: value })} />
        {variant === "ADMIN" ? (
          <FilterSelect label="Payment" value={params.paymentStatus ?? ""} allLabel="All payments" options={PAYMENT_STATUS_OPTIONS} onChange={(value) => update({ paymentStatus: value })} />
        ) : null}
        <FilterDate label="From" value={params.fromDate ?? ""} onChange={(value) => update({ fromDate: value })} />
        <FilterDate label="To" value={params.toDate ?? ""} onChange={(value) => update({ toDate: value })} />
        <FilterSelect label="Sort" value={params.sort ?? ""} allLabel="Newest first" options={SORT_OPTIONS.slice(1)} onChange={(value) => update({ sort: value })} />
      </FilterBar>

      {variant === "ADMIN" && params.operatorId ? (
        <button
          type="button"
          onClick={() => update({ operatorId: "" })}
          className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800"
        >
          Filtered by one operator <X className="size-3" aria-hidden="true" />
        </button>
      ) : null}

      <ListView
        list={list}
        columns={columns}
        rowKey={(row) => row._id}
        itemName="requests"
        update={update}
        empty={{ icon: ClipboardList, title: "No requests found", description: "Requests matching these filters will appear here." }}
      />
    </div>
  );
}
