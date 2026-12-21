"use client";

import type { LucideIcon } from "lucide-react";
import type { ApiListState } from "@/lib/list-query";
import { DataTable, TableSkeleton, type Column } from "./DataTable";
import { ErrorState } from "./DataState";
import { EmptyState } from "./EmptyState";
import { Pagination } from "./Pagination";

interface ListViewProps<T> {
  list: ApiListState<T>;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  itemName: string;
  empty: { icon: LucideIcon; title: string; description: string };
  update: (changes: Record<string, string>) => void;
}

/** Loading, error, empty and table-with-pagination states for every admin/operator list. */
export function ListView<T>({ list, columns, rowKey, itemName, empty, update }: ListViewProps<T>) {
  if (list.loading) return <TableSkeleton />;
  if (list.error) return <ErrorState message={list.error} onRetry={list.reload} />;
  if (list.rows.length === 0) return <EmptyState icon={empty.icon} title={empty.title} description={empty.description} />;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <DataTable columns={columns} rows={list.rows} rowKey={rowKey} />
      {list.pagination ? <Pagination className="border-t border-slate-100" pagination={list.pagination} itemName={itemName} update={update} /> : null}
    </div>
  );
}
