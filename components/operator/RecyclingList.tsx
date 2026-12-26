"use client";

import Link from "next/link";
import { Recycle } from "lucide-react";
import type { Column } from "@/components/dashboard/DataTable";
import { FilterBar, FilterSelect } from "@/components/dashboard/ListFilters";
import { ListView } from "@/components/dashboard/ListView";
import { RequestStatusBadge } from "@/components/requests/RequestBadges";
import { buttonVariants } from "@/components/ui/button";
import type { RecyclingListItem } from "@/lib/api-types";
import { formatKg } from "@/lib/format";
import { useApiList, useListQuery, useSearchInput } from "@/lib/list-query";

export function RecyclingList() {
  const { params, queryString, update, clear } = useListQuery();
  const [search, setSearch] = useSearchInput(params.search ?? "", update);
  const list = useApiList<RecyclingListItem>("/operator/recycling", queryString);

  const columns: Column<RecyclingListItem>[] = [
    {
      header: "Request",
      cell: (row) => (
        <Link href={`/operator/recycling/${row._id}`} className="font-mono text-xs font-semibold text-slate-900 hover:text-emerald-700 hover:underline">
          {row.requestNumber}
        </Link>
      ),
    },
    { header: "Customer", cell: (row) => row.customer.name },
    { header: "Categories", cell: (row) => <span className="text-xs text-slate-700">{row.categories.join(", ")}</span> },
    { header: "Collected", cell: (row) => formatKg(row.totalActualKg) },
    {
      header: "Processed",
      cell: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.recycling.processed} / {row.recycling.total} categories
        </span>
      ),
    },
    { header: "Status", cell: (row) => <RequestStatusBadge status={row.status} /> },
    {
      header: "Open",
      className: "text-right",
      cell: (row) => (
        <Link href={`/operator/recycling/${row._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          {row.status === "PAID" ? "Record recycling" : "View"}
        </Link>
      ),
    },
  ];

  return (
    <div>
      <FilterBar search={{ label: "Search", placeholder: "Request number or customer name", value: search, onChange: setSearch }} onClear={() => { setSearch(""); clear(); }}>
        <FilterSelect label="Status" value={params.status ?? ""} allLabel="Paid and completed" options={[["PAID", "Needs recycling"], ["COMPLETED", "Completed"]]} onChange={(value) => update({ status: value })} />
      </FilterBar>

      <ListView
        list={list}
        columns={columns}
        rowKey={(row) => row._id}
        itemName="requests"
        update={update}
        empty={{ icon: Recycle, title: "Nothing to process", description: "Paid requests assigned to you appear here for sorting and recycling." }}
      />
    </div>
  );
}
