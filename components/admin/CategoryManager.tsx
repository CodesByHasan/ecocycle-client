"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ActiveBadge } from "@/components/dashboard/Badges";
import type { Column } from "@/components/dashboard/DataTable";
import { ConfirmDialog, Dialog } from "@/components/dashboard/Dialog";
import { Field } from "@/components/dashboard/Field";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { FilterBar, FilterSelect } from "@/components/dashboard/ListFilters";
import { ListView } from "@/components/dashboard/ListView";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { Category } from "@/lib/api-types";
import { formatBDT } from "@/lib/format";
import { useApiList, useListQuery, useSearchInput } from "@/lib/list-query";

const formSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name is too long"),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(500, "Description is too long"),
  pricePerKg: z.number({ error: "Enter a valid price" }).min(0, "Price cannot be negative").max(100000, "Price is too high"),
  examples: z.string().max(400, "Too many examples"),
  imageUrl: z.string().min(1, "Category image is required"),
  isActive: z.boolean(),
});
type FormValues = z.infer<typeof formSchema>;

function CategoryFormDialog({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      pricePerKg: category?.pricePerKg ?? 0,
      examples: category?.acceptedExamples.join(", ") ?? "",
      imageUrl: category?.imageUrl ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const onSubmit = async (values: FormValues) => {
    const payload = {
      name: values.name,
      description: values.description,
      imageUrl: values.imageUrl,
      pricePerKg: values.pricePerKg,
      isActive: values.isActive,
      acceptedExamples: values.examples.split(",").map((item) => item.trim()).filter(Boolean),
    };

    try {
      await apiRequest(category ? `/admin/categories/${category._id}` : "/admin/categories", {
        method: category ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      toast.success(category ? "Category updated." : "Category created.");
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return (
    <Dialog title={category ? "Edit category" : "New category"} onClose={onClose} wide>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Field id="name" label="Category name" error={errors.name?.message}>
          <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field id="description" label="Description" error={errors.description?.message}>
          <Textarea id="description" {...register("description")} aria-invalid={!!errors.description} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="pricePerKg" label="Price per kg (৳)" error={errors.pricePerKg?.message}>
            <Input id="pricePerKg" type="number" step="0.01" min="0" {...register("pricePerKg", { valueAsNumber: true })} aria-invalid={!!errors.pricePerKg} />
          </Field>
          <Field id="isActive" label="Status">
            <Select id="isActive" value={String(watch("isActive"))} onChange={(event) => setValue("isActive", event.target.value === "true")}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </Field>
        </div>
        <Field id="examples" label="Accepted examples" hint="Separate with commas, e.g. PET bottles, Food containers" error={errors.examples?.message}>
          <Input id="examples" {...register("examples")} />
        </Field>
        <ImageUploadField
          label="Category image"
          purpose="category"
          value={watch("imageUrl") || null}
          onChange={(url) => setValue("imageUrl", url ?? "", { shouldValidate: true })}
          error={errors.imageUrl?.message}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 text-white hover:bg-emerald-700">
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Saving..." : "Save category"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function CategoryManager() {
  const { params, queryString, update, clear } = useListQuery();
  const [search, setSearch] = useSearchInput(params.search ?? "", update);
  const list = useApiList<Category>("/admin/categories", queryString);

  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [pending, setPending] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setPending(true);
    try {
      const result = await apiRequest<{ deleted: boolean }>(`/admin/categories/${deleting._id}`, { method: "DELETE" });
      toast.success(result.deleted ? "Category deleted." : "Category is used by requests, so it was deactivated instead.");
      setDeleting(null);
      list.reload();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const columns: Column<Category>[] = [
    {
      header: "Category",
      cell: (row) => (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={row.imageUrl} alt="" className="size-10 shrink-0 rounded-lg border border-slate-200 object-cover" />
          <div className="min-w-0">
            <p className="font-medium text-slate-900">{row.name}</p>
            <p className="max-w-xs truncate text-xs text-slate-500">{row.description}</p>
          </div>
        </div>
      ),
    },
    { header: "Price / kg", cell: (row) => formatBDT(row.pricePerKg) },
    { header: "Examples", cell: (row) => <span className="text-xs text-slate-600">{row.acceptedExamples.join(", ") || "—"}</span> },
    { header: "Status", cell: (row) => <ActiveBadge active={row.isActive} /> },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end gap-1">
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
        title="Waste categories"
        description="Categories and prices used by customers when requesting a pickup. Price changes apply to new requests only."
        actions={
          <Button type="button" onClick={() => setEditing("new")} className="bg-emerald-600 text-white hover:bg-emerald-700">
            <Plus className="size-4" aria-hidden="true" />
            New category
          </Button>
        }
      />

      <FilterBar search={{ label: "Search", placeholder: "Category name", value: search, onChange: setSearch }} onClear={() => { setSearch(""); clear(); }}>
        <FilterSelect
          label="Status"
          value={params.status ?? ""}
          allLabel="All statuses"
          options={[["active", "Active"], ["inactive", "Inactive"]]}
          onChange={(value) => update({ status: value })}
        />
        <FilterSelect
          label="Sort"
          value={params.sort ?? ""}
          allLabel="Name (A–Z)"
          options={[["-name", "Name (Z–A)"], ["pricePerKg", "Price (low to high)"], ["-pricePerKg", "Price (high to low)"], ["-createdAt", "Newest"]]}
          onChange={(value) => update({ sort: value })}
        />
      </FilterBar>

      <ListView
        list={list}
        columns={columns}
        rowKey={(row) => row._id}
        itemName="categories"
        update={update}
        empty={{ icon: Tags, title: "No categories found", description: "Create a category or adjust the filters." }}
      />

      {editing ? (
        <CategoryFormDialog
          category={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title="Delete category"
          message={`Delete "${deleting.name}"? If customers have already used it, it will be deactivated instead so their requests keep the saved details.`}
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
