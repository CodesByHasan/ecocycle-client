"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/DataState";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { ConfirmDialog } from "@/components/dashboard/Dialog";
import { Field } from "@/components/dashboard/Field";
import { RequestDetailView } from "@/components/requests/RequestDetailView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { RecyclingCenter, RecyclingRecord, RequestDetail } from "@/lib/api-types";
import { formatKg, roundMoney } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";

interface RecordFormProps {
  requestId: string;
  record: RecyclingRecord;
  centers: RecyclingCenter[];
  onSaved: () => void;
}

function RecordForm({ requestId, record, centers, onSaved }: RecordFormProps) {
  const [recyclable, setRecyclable] = useState(record.recyclableKg?.toString() ?? "");
  const [nonRecyclable, setNonRecyclable] = useState(record.nonRecyclableKg?.toString() ?? "");
  const [centerId, setCenterId] = useState(centers.find((center) => center.name === record.centerName)?._id ?? "");
  const [notes, setNotes] = useState(record.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const a = Number(recyclable);
  const b = Number(nonRecyclable);
  const remaining = roundMoney(record.actualWeightKg - (Number.isFinite(a) ? a : 0) - (Number.isFinite(b) ? b : 0));

  const save = async () => {
    if (recyclable === "" || nonRecyclable === "" || !Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) {
      setError("Enter both weights (0 or more).");
      return;
    }
    if (roundMoney(a + b) !== roundMoney(record.actualWeightKg)) {
      setError(`Recyclable + non-recyclable must equal ${record.actualWeightKg} kg.`);
      return;
    }

    setError(null);
    setPending(true);
    try {
      await apiRequest(`/operator/recycling/${requestId}/categories/${record.categoryId}`, {
        method: "PATCH",
        body: JSON.stringify({
          recyclableKg: a,
          nonRecyclableKg: b,
          ...(centerId ? { centerId } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        }),
      });
      toast.success(`${record.categoryName} saved.`);
      onSaved();
    } catch (saveError) {
      setError(apiErrorMessage(saveError));
    } finally {
      setPending(false);
    }
  };

  return (
    <fieldset className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-900">
        {record.categoryName}
        <span className="text-xs font-normal text-slate-500">collected {formatKg(record.actualWeightKg)}</span>
        {record.status === "PROCESSED" ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
            <Check className="size-3" aria-hidden="true" /> Processed
          </span>
        ) : (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">Pending</span>
        )}
      </legend>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`rec-${record.categoryId}`} label="Recyclable (kg)">
          <Input id={`rec-${record.categoryId}`} type="number" inputMode="decimal" step="0.01" min="0" value={recyclable} onChange={(event) => setRecyclable(event.target.value)} />
        </Field>
        <Field id={`non-${record.categoryId}`} label="Non-recyclable (kg)">
          <Input id={`non-${record.categoryId}`} type="number" inputMode="decimal" step="0.01" min="0" value={nonRecyclable} onChange={(event) => setNonRecyclable(event.target.value)} />
        </Field>
      </div>

      <p className={remaining === 0 ? "text-xs text-emerald-700" : "text-xs text-slate-500"}>
        {remaining === 0 ? "Weights add up." : `Remaining to allocate: ${remaining} kg`}
      </p>

      <Field id={`center-${record.categoryId}`} label="Recycling center (optional)">
        <Select id={`center-${record.categoryId}`} value={centerId} onChange={(event) => setCenterId(event.target.value)}>
          <option value="">No center selected</option>
          {centers.map((center) => (
            <option key={center._id} value={center._id}>{center.name} — {center.city}</option>
          ))}
        </Select>
      </Field>

      <Field id={`notes-${record.categoryId}`} label="Processing notes (optional)">
        <Textarea id={`notes-${record.categoryId}`} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} />
      </Field>

      {error ? <p role="alert" className="text-sm text-rose-600">{error}</p> : null}

      <Button type="button" size="sm" disabled={pending} onClick={save} className="bg-emerald-600 text-white hover:bg-emerald-700">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {record.status === "PROCESSED" ? "Update record" : "Save record"}
      </Button>
    </fieldset>
  );
}

export function RecyclingDetail({ id }: { id: string }) {
  const request = useApiResource<RequestDetail>(`/operator/recycling/${id}`);
  const centers = useApiResource<RecyclingCenter[]>("/operator/recycling/centers");
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  if (request.loading || centers.loading) return <TableSkeleton rows={5} />;
  if (request.error || !request.data) return <ErrorState message={request.error ?? "Request not found."} onRetry={request.reload} />;

  const data = request.data;
  const allProcessed = data.recycling.length > 0 && data.recycling.every((record) => record.status === "PROCESSED");

  const complete = async () => {
    setPending(true);
    try {
      await apiRequest(`/operator/recycling/${id}/complete`, { method: "POST", body: "{}" });
      toast.success("Request completed. The customer was notified.");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
      setConfirming(false);
      request.reload();
    }
  };

  return (
    <div className="space-y-4">
      <Link href="/operator/recycling" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to recycling
      </Link>

      {data.status === "PAID" ? (
        <section className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Record recycling</h2>
            <p className="text-xs text-slate-500">For each category, recyclable + non-recyclable must equal the collected weight.</p>
          </div>

          {data.recycling.map((record) => (
            <RecordForm key={`${record.categoryId}-${record.processedAt}`} requestId={id} record={record} centers={centers.data ?? []} onSaved={request.reload} />
          ))}

          <div className="flex flex-col gap-2 border-t border-emerald-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600">
              {allProcessed ? "All categories are processed." : "Process every category to complete this request."}
            </p>
            <Button type="button" disabled={!allProcessed} onClick={() => setConfirming(true)} className="bg-emerald-600 text-white hover:bg-emerald-700">
              Mark request completed
            </Button>
          </div>
        </section>
      ) : null}

      <RequestDetailView request={data} viewer="OPERATOR" />

      {confirming ? (
        <ConfirmDialog
          title="Complete this request?"
          message="The recycling records will be final and the customer will be notified."
          confirmLabel="Complete request"
          pending={pending}
          onConfirm={complete}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </div>
  );
}
