"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/DataState";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { ConfirmDialog } from "@/components/dashboard/Dialog";
import { Field } from "@/components/dashboard/Field";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { RequestDetailView } from "@/components/requests/RequestDetailView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { RequestDetail } from "@/lib/api-types";
import { formatBDT, roundMoney, todayInDhaka } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";
import { TIME_SLOTS } from "@/lib/request-ui";

function ScheduleCard({ request, onDone }: { request: RequestDetail; onDone: () => void }) {
  const [date, setDate] = useState(request.schedule?.date ?? request.pickup.preferredDate);
  const [timeSlot, setTimeSlot] = useState(request.schedule?.timeSlot ?? request.pickup.preferredTimeSlot);
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!date || date < todayInDhaka()) {
      toast.error("Choose today or a future date.");
      return;
    }
    if (!timeSlot) {
      toast.error("Choose a time slot.");
      return;
    }
    setPending(true);
    try {
      await apiRequest(`/operator/requests/${request._id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify({ date, timeSlot }),
      });
      toast.success(request.status === "SCHEDULED" ? "Pickup schedule updated." : "Pickup scheduled.");
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Pickup schedule</h2>
      <p className="mt-1 text-xs text-slate-500">Confirm or update a convenient pickup date with the customer.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field id="schedule-date" label="Pickup date">
          <Input id="schedule-date" type="date" min={todayInDhaka()} value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Field id="schedule-slot" label="Time slot">
          <Select id="schedule-slot" value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="mt-4 flex justify-end">
        <Button type="button" disabled={pending} onClick={submit} className="bg-emerald-600 text-white hover:bg-emerald-700">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {pending ? "Saving..." : request.status === "SCHEDULED" ? "Update schedule" : "Confirm schedule"}
        </Button>
      </div>
    </section>
  );
}

function CollectCard({ request, onDone }: { request: RequestDetail; onDone: () => void }) {
  const [weights, setWeights] = useState<Record<string, string>>(() =>
    Object.fromEntries(request.items.map((item) => [item.categoryId, String(item.actualWeightKg ?? item.estimatedWeightKg)]))
  );
  const [notes, setNotes] = useState(request.collectionDetails?.notes ?? "");
  const [proofImageUrl, setProofImageUrl] = useState<string | null>(request.collectionDetails?.proofImageUrl ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  const parsedItems = request.items.map((item) => ({
    item,
    weight: Number(weights[item.categoryId]),
  }));
  const previewFee = roundMoney(
    parsedItems.reduce((sum, { item, weight }) => {
      const safeWeight = Number.isFinite(weight) && weight > 0 ? weight : 0;
      return sum + roundMoney(safeWeight * item.pricePerKg);
    }, 0)
  );

  const review = () => {
    const found: Record<string, string> = {};
    for (const { item, weight } of parsedItems) {
      if (!Number.isFinite(weight) || weight <= 0) found[item.categoryId] = "Enter a weight greater than 0 kg.";
      else if (weight > 10000) found[item.categoryId] = "Weight is too large.";
    }
    if (notes.length > 500) found.notes = "Notes must be 500 characters or fewer.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields before recording the collection.");
      return;
    }
    setConfirming(true);
  };

  const collect = async () => {
    setPending(true);
    try {
      await apiRequest(`/operator/requests/${request._id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: request.items.map((item) => ({
            categoryId: item.categoryId,
            actualWeightKg: Number(weights[item.categoryId]),
          })),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
          ...(proofImageUrl ? { proofImageUrl } : {}),
        }),
      });
      toast.success("Collection recorded. The final fee is ready for payment.");
      setConfirming(false);
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
      setConfirming(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Record collection</h2>
      <p className="mt-1 text-xs text-slate-500">Enter the actual weight of each category. The final fee is calculated by the server from these weights and the prices saved on the request.</p>

      <div className="mt-4 space-y-3">
        {request.items.map((item) => (
          <Field key={item.categoryId} id={`actual-${item.categoryId}`} label={`${item.categoryName} — actual weight (kg)`} error={errors[item.categoryId]} hint={`Saved price: ${formatBDT(item.pricePerKg)} / kg`}>
            <Input
              id={`actual-${item.categoryId}`}
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              value={weights[item.categoryId] ?? ""}
              onChange={(event) => setWeights((current) => ({ ...current, [item.categoryId]: event.target.value }))}
              aria-invalid={!!errors[item.categoryId]}
            />
          </Field>
        ))}

        <Field id="collection-notes" label="Collection notes (optional)" error={errors.notes}>
          <Textarea id="collection-notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} />
        </Field>

        <ImageUploadField label="Collection proof photo" purpose="proof" optional value={proofImageUrl} onChange={setProofImageUrl} />
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-slate-500">Calculated final fee</p>
          <p className="text-lg font-bold text-slate-900">{formatBDT(previewFee)}</p>
        </div>
        <Button type="button" onClick={review} className="bg-emerald-600 text-white hover:bg-emerald-700">
          Review &amp; record collection
        </Button>
      </div>

      {confirming ? (
        <ConfirmDialog
          title="Confirm waste collection"
          message={`Record actual weights and calculate the final fee of ${formatBDT(previewFee)}? Collection details cannot be edited after this step.`}
          confirmLabel="Record collection"
          pending={pending}
          onConfirm={collect}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </section>
  );
}

export function OperatorRequestDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useApiResource<RequestDetail>(`/operator/requests/${id}`);

  if (loading) return <TableSkeleton rows={5} />;
  if (error || !data) return <ErrorState message={error ?? "Request not found."} onRetry={reload} />;

  const canSchedule = data.status === "APPROVED" || data.status === "SCHEDULED";
  const canCollect = data.status === "SCHEDULED";

  return (
    <div className="space-y-4">
      <Link href="/operator/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to assigned requests
      </Link>

      <RequestDetailView request={data} viewer="OPERATOR" />

      {canSchedule ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ScheduleCard request={data} onDone={reload} />
          {canCollect ? <CollectCard key={data.updatedAt} request={data} onDone={reload} /> : null}
        </div>
      ) : null}
    </div>
  );
}
