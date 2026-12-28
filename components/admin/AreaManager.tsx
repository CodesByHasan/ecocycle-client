"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { Area } from "@/lib/api-types";
import { useApiList, useListQuery, useSearchInput } from "@/lib/list-query";

const formSchema = z.object({
  name: z.string().trim().min(2, "Area name must be at least 2 characters").max(80),
  city: z.string().trim().min(2, "City or district is required").max(80),
  description: z.string().trim().min(1, "Description is required").max(300, "Description is too long"),
  isActive: z.boolean(),
});
type FormValues = z.infer<typeof formSchema>;

function AreaFormDialog({ area, onClose, onSaved }: { area: Area | null; onClose: () => void; onSaved: () => void }) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: area?.name ?? "", city: area?.city ?? "", description: area?.description ?? "", isActive: area?.isActive ?? true },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await apiRequest(area ? `/admin/areas/${area._id}` : "/admin/areas", {
        method: area ? "PATCH" : "POST",
        body: JSON.stringify(values),
      });
      toast.success(area ? "Area updated." : "Area created.");
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return (
    <Dialog title={area ? "Edit service area" : "New service area"} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field id="name" label="Area name" error={errors.name?.message}>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="city" label="City or district" error={errors.city?.message}>
          <Input id="city" {...register("city")} aria-invalid={!!errors.city} />
        </Field>
        <Field id="description" label="Short description" error={errors.description?.message}>
          <Textarea id="description" {...register("description")} aria-invalid={!!errors.description} />
        </Field>
        <Field id="isActive" label="Status">
          <Select id="isActive" value={String(watch("isActive"))} onChange={(event) => setValue("isActive", event.target.value === "true")}>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 text-white hover:bg-emerald-700">
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Saving..." : "Save area"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function AreaManager() {
  const { params, queryString, update, clear } = useListQuery();
  const [search, setSearch] = useSearchInput(params.search ?? "", update);
  const list = useApiList<Area>("/admin/areas", queryString);

  const [editing, setEditing] = useState<Area | "new" | null>(null);
  const [deleting, setDeleting] = useState<Area | null>(null);
  const [pending, setPending] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setPending(true);
    try {
      const result = await apiRequest<{ deleted: boolean }>(`/admin/areas/${deleting._id}`, { method: "DELETE" });
      toast.success(result.deleted ? "Area deleted." : "Area is used by requests, so it was deactivated instead.");
      setDeleting(null);
      list.reload();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const toggleActive = async (area: Area) => {
    try {
      await apiRequest(`/admin/areas/${area._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !area.isActive }) });
      toast.success(area.isActive ? "Area deactivated." : "Area activated.");
      list.reload();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  const columns: Column<Area>[] = [
    { header: "Area", cell: (row) => <span className="font-medium text-slate-900">{row.name}</span> },
    { header: "City / district", cell: (row) => row.city },
    { header: "Description", cell: (row) => <span className="text-xs text-slate-600">{row.description || "—"}</span> },
    { header: "Status", cell: (row) => <ActiveBadge active={row.isActive} /> },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => toggleActive(row)}>
            {row.isActive ? "Deactivate" : "Activate"}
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
        title="Collection areas"
        description="Customers can only request a pickup from active service areas."
        actions={
          <Button type="button" onClick={() => setEditing("new")} className="bg-emerald-600 text-white hover:bg-emerald-700">
            <Plus className="size-4" aria-hidden="true" />
            New area
          </Button>
        }
      />

      <FilterBar search={{ label: "Search", placeholder: "Area or city", value: search, onChange: setSearch }} onClear={() => { setSearch(""); clear(); }}>
        <FilterSelect
          label="Status"
          value={params.status ?? ""}
          allLabel="All statuses"
          options={[["active", "Active"], ["inactive", "Inactive"]]}
          onChange={(value) => update({ status: value })}
        />
      </FilterBar>

      <ListView
        list={list}
        columns={columns}
        rowKey={(row) => row._id}
        itemName="areas"
        update={update}
        empty={{ icon: MapPin, title: "No areas found", description: "Create a service area or adjust the filters." }}
      />

      {editing ? (
        <AreaFormDialog
          area={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete area"
          message={`Delete "${deleting.name}"? If requests already use it, it will be deactivated instead.`}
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
