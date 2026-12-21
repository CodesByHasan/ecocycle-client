"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ActiveBadge } from "@/components/dashboard/Badges";
import type { Column } from "@/components/dashboard/DataTable";
import { ConfirmDialog, Dialog } from "@/components/dashboard/Dialog";
import { Field } from "@/components/dashboard/Field";
import { FilterBar, FilterSelect } from "@/components/dashboard/ListFilters";
import { ListView } from "@/components/dashboard/ListView";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { OperatorItem } from "@/lib/api-types";
import { formatDate } from "@/lib/format";
import { useApiList, useListQuery, useSearchInput } from "@/lib/list-query";
import { BD_PHONE_REGEX, normalizeBdPhone } from "@/lib/validation/auth";

const baseShape = {
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().regex(BD_PHONE_REGEX, "Enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX)"),
};
const createSchema = z.object({
  ...baseShape,
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Temporary password must be at least 8 characters").max(128),
});
const editSchema = z.object(baseShape);

type CreateValues = z.infer<typeof createSchema>;
type EditValues = z.infer<typeof editSchema>;

function OperatorFormDialog({ operator, onClose, onSaved }: { operator: OperatorItem | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = operator !== null;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateValues>({
    resolver: zodResolver(isEdit ? (editSchema as unknown as typeof createSchema) : createSchema),
    defaultValues: { name: operator?.name ?? "", phone: operator?.phone ?? "", email: operator?.email ?? "", password: "" },
  });

  const onSubmit = async (values: CreateValues | EditValues) => {
    try {
      if (isEdit) {
        await apiRequest(`/admin/operators/${operator._id}`, {
          method: "PATCH",
          body: JSON.stringify({ name: values.name, phone: normalizeBdPhone(values.phone) }),
        });
        toast.success("Operator updated.");
      } else {
        const full = values as CreateValues;
        await apiRequest("/admin/operators", {
          method: "POST",
          body: JSON.stringify({ ...full, phone: normalizeBdPhone(full.phone) }),
        });
        toast.success("Operator account created.");
      }
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return (
    <Dialog title={isEdit ? "Edit operator" : "New operator"} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field id="name" label="Full name" error={errors.name?.message}>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        {!isEdit ? (
          <Field id="email" label="Email" error={errors.email?.message}>
            <Input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} />
          </Field>
        ) : null}
        <Field id="phone" label="Phone number" error={errors.phone?.message}>
          <Input id="phone" type="tel" placeholder="017XXXXXXXX" {...register("phone")} aria-invalid={!!errors.phone} />
        </Field>
        {!isEdit ? (
          <Field id="password" label="Temporary password" hint="Share it securely; the operator should change it after first login." error={errors.password?.message}>
            <Input id="password" type="password" autoComplete="new-password" {...register("password")} aria-invalid={!!errors.password} />
          </Field>
        ) : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 text-white hover:bg-emerald-700">
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Saving..." : isEdit ? "Save changes" : "Create operator"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function OperatorManager() {
  const { params, queryString, update, clear } = useListQuery();
  const [search, setSearch] = useSearchInput(params.search ?? "", update);
  const list = useApiList<OperatorItem>("/admin/operators", queryString);

  const [editing, setEditing] = useState<OperatorItem | "new" | null>(null);
  const [deleting, setDeleting] = useState<OperatorItem | null>(null);
  const [pending, setPending] = useState(false);

  const toggleStatus = async (operator: OperatorItem) => {
    const next = operator.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await apiRequest(`/admin/operators/${operator._id}/status`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      toast.success(next === "ACTIVE" ? "Operator activated." : "Operator deactivated.");
      list.reload();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setPending(true);
    try {
      const result = await apiRequest<{ deleted: boolean }>(`/admin/operators/${deleting._id}`, { method: "DELETE" });
      toast.success(result.deleted ? "Operator deleted." : "Operator has records, so the account was deactivated instead.");
      setDeleting(null);
      list.reload();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const columns: Column<OperatorItem>[] = [
    {
      header: "Operator",
      cell: (row) => (
        <div>
          <Link href={`/admin/operators/${row._id}`} className="font-medium text-slate-900 hover:text-emerald-700 hover:underline">
            {row.name}
          </Link>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    { header: "Phone", cell: (row) => row.phone ?? "—" },
    { header: "Status", cell: (row) => <ActiveBadge active={row.status === "ACTIVE"} /> },
    { header: "Created", cell: (row) => formatDate(row.createdAt) },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => toggleStatus(row)}>
            {row.status === "ACTIVE" ? "Deactivate" : "Activate"}
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${row.name}`} onClick={() => setEditing(row)}>
            <Pencil className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${row.name}`} onClick={() => setDeleting(row)}>
            <Trash2 className="size-4 text-rose-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Operators"
        description="Create operator accounts, activate or deactivate them and review their assigned work."
        actions={
          <Button type="button" onClick={() => setEditing("new")} className="bg-emerald-600 text-white hover:bg-emerald-700">
            <Plus className="size-4" aria-hidden="true" />
            New operator
          </Button>
        }
      />

      <FilterBar search={{ label: "Search", placeholder: "Name, email or phone", value: search, onChange: setSearch }} onClear={() => { setSearch(""); clear(); }}>
        <FilterSelect
          label="Status"
          value={params.status ?? ""}
          allLabel="All statuses"
          options={[["ACTIVE", "Active"], ["INACTIVE", "Inactive"]]}
          onChange={(value) => update({ status: value })}
        />
      </FilterBar>

      <ListView
        list={list}
        columns={columns}
        rowKey={(row) => row._id}
        itemName="operators"
        update={update}
        empty={{ icon: Users, title: "No operators found", description: "Create an operator account to start assigning pickups." }}
      />

      {editing ? (
        <OperatorFormDialog
          operator={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete operator"
          message={`Delete ${deleting.name}? If this operator already has collection records, the account is deactivated instead.`}
          confirmLabel="Delete"
          destructive
          pending={pending}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}
