"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import type { Column } from "@/components/dashboard/DataTable";
import { Dialog } from "@/components/dashboard/Dialog";
import { FilterBar, FilterSelect } from "@/components/dashboard/ListFilters";
import { ListView } from "@/components/dashboard/ListView";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { AttemptStatusBadge } from "@/components/requests/RequestBadges";
import { Button } from "@/components/ui/button";
import type { PaymentView } from "@/lib/api-types";
import { formatBDT, formatDateTime } from "@/lib/format";
import { useApiList, useListQuery, useSearchInput } from "@/lib/list-query";
import { ATTEMPT_STATUS_OPTIONS } from "@/lib/request-ui";

function Detail({ payment, onClose }: { payment: PaymentView; onClose: () => void }) {
  const rows: [string, string][] = [
    ["Request number", payment.requestNumber],
    ["Transaction ID", payment.transactionId],
    ["Amount", formatBDT(payment.amount)],
    ["Payment method", payment.method ?? "—"],
    ["Attempt", `#${payment.attemptNumber}`],
    ["Created", formatDateTime(payment.createdAt)],
    ["Paid on", payment.paidAt ? formatDateTime(payment.paidAt) : "—"],
  ];

  return (
    <Dialog title="Payment details" onClose={onClose}>
      <dl className="space-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4">
            <dt className="shrink-0 text-slate-500">{label}</dt>
            <dd className="min-w-0 text-right font-medium break-all text-slate-800">{value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4">
          <dt className="text-slate-500">Status</dt>
          <dd><AttemptStatusBadge status={payment.status} /></dd>
        </div>
      </dl>
    </Dialog>
  );
}

export function PaymentHistory() {
  const { params, queryString, update, clear } = useListQuery();
  const [search, setSearch] = useSearchInput(params.search ?? "", update);
  const list = useApiList<PaymentView>("/payments/history", queryString);
  const [selected, setSelected] = useState<PaymentView | null>(null);

  const columns: Column<PaymentView>[] = [
    { header: "Request", cell: (row) => <span className="font-mono text-xs font-semibold">{row.requestNumber}</span> },
    { header: "Transaction ID", cell: (row) => <span className="font-mono text-xs break-all text-slate-600">{row.transactionId}</span> },
    { header: "Amount", cell: (row) => <span className="font-medium">{formatBDT(row.amount)}</span> },
    { header: "Method", cell: (row) => <span className="capitalize">{row.method ?? "—"}</span> },
    { header: "Date", cell: (row) => formatDateTime(row.paidAt ?? row.createdAt) },
    { header: "Status", cell: (row) => <AttemptStatusBadge status={row.status} /> },
    {
      header: "Details",
      className: "text-right",
      cell: (row) => (
        <Button type="button" variant="outline" size="sm" onClick={() => setSelected(row)}>
          View details
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Payment history" description="Every payment attempt for your collection requests." />

      <FilterBar search={{ label: "Search", placeholder: "Request number or transaction ID", value: search, onChange: setSearch }} onClear={() => { setSearch(""); clear(); }}>
        <FilterSelect label="Status" value={params.status ?? ""} allLabel="All statuses" options={ATTEMPT_STATUS_OPTIONS} onChange={(value) => update({ status: value })} />
        <FilterSelect
          label="Sort"
          value={params.sort ?? ""}
          allLabel="Newest first"
          options={[["createdAt", "Oldest first"], ["-amount", "Highest amount"], ["amount", "Lowest amount"]]}
          onChange={(value) => update({ sort: value })}
        />
      </FilterBar>

      <ListView
        list={list}
        columns={columns}
        rowKey={(row) => row._id}
        itemName="payments"
        update={update}
        empty={{ icon: CreditCard, title: "No payments yet", description: "Payments appear here once a collection fee is ready to pay." }}
      />

      {selected ? <Detail payment={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
