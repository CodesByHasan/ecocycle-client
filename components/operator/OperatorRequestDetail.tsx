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

function Card({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ScheduleCard({ request, onDone }: { request: RequestDetail; onDone: () => void }) {
  const [date, setDate] = useState(request.schedule?.date ?? request.pickup.preferredDate);
  const [timeSlot, setTimeSlot] = useState(request.schedule?.timeSlot ?? request.pickup.preferredTimeSlot);
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!date || date < todayInDhaka()) {
      toast.error("Choose today or a future date.");
      return;
    }

    setPending(true);
    try {
      await apiRequest(`/operator/requests/${request._id}/schedule`, { method: "PATCH", body: JSON.stringify({ date, timeSlot }) });
      toast.success("Pickup schedule confirmed.");
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
      onDone();
    } finally {
      setPending(false);
    }
  };

  return (
    <Card
      title={request.status === "SCHEDULED" ? "Update pickup schedule" : "Confirm pickup schedule"}
      description={`Customer preference: ${request.pickup.preferredDate}, ${request.pickup.preferredTimeSlot}`}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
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
        <Button type="button" disabled={pending} onClick={submit} className="bg-emerald-600 text-white hover:bg-emerald-700">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Save schedule
        </Button>
      </div>
    </Card>
  );
}

function CollectCard({ request, onDone }: { request: RequestDetail; onDone: () => void }) {
  const [weights, setWeights] = useState<Record<string, string>>(() => Object.fromEntries(request.items.map((item) => [item.categoryId, ""])));
  const [notes, setNotes] = useState("");
  const [proof, setProof] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  // Preview only: the backend recalculates the real final fee from the saved prices.
  const preview = roundMoney(
    request.items.reduce((sum, item) => sum + roundMoney((Number(weights[item.categoryId]) || 0) * item.pricePerKg), 0)
  );

  const validate = (): boolean => {
    const found: Record<string, string> = {};
    for (const item of request.items) {
      const value = Number(weights[item.categoryId]);
      if (!weights[item.categoryId] || !Number.isFinite(value) || value <= 0) found[item.categoryId] = "Enter the actual weight (greater than 0).";
      else if (value > 10000) found[item.categoryId] = "Weight is too large.";
    }
    if (notes.length > 500) found.notes = "Notes must be 500 characters or fewer.";
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const submit = async () => {
    setPending(true);
    try {
      await apiRequest(`/operator/requests/${request._id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: request.items.map((item) => ({ categoryId: item.categoryId, actualWeightKg: Number(weights[item.categoryId]) })),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
          ...(proof ? { proofImageUrl: proof } : {}),
        }),
      });
      toast.success("Collection recorded. Confirm the final fee to request payment.");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
      setConfirming(false);
      onDone();
    }
  };

  return (
    <Card title="Record collected waste" description="Enter the actual weight for each category. The final fee is calculated by the server from the prices saved on this request.">
      <div className="space-y-4">
        {request.items.map((item) => (
          <Field
            key={item.categoryId}
            id={`weight-${item.categoryId}`}
            label={`${item.categoryName} — actual weight (kg)`}
            hint={`Estimated ${item.estimatedWeightKg} kg · ${formatBDT(item.pricePerKg)} / kg`}
            error={errors[item.categoryId]}
          >
            <Input
              id={`weight-${item.categoryId}`}
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              value={weights[item.categoryId]}
              onChange={(event) => setWeights((current) => ({ ...current, [item.categoryId]: event.target.value }))}
              aria-invalid={!!errors[item.categoryId]}
            />
          </Field>
        ))}

        <Field id="notes" label="Collection notes (optional)" error={errors.notes}>
          <Textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </Field>

        <ImageUploadField label="Collection proof photo" purpose="proof" optional value={proof} onChange={setProof} />

        <div className="flex flex-col gap-3 border-t border-emerald-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Estimated final fee: <span className="text-base font-bold text-slate-900">{formatBDT(preview)}</span>
          </p>
          <Button
            type="button"
            onClick={() => validate() && setConfirming(true)}
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            Submit collection
          </Button>
        </div>
      </div>

      {confirming ? (
        <ConfirmDialog
          title="Submit collection?"
          message="The actual weights cannot be changed afterwards. The final fee will be calculated and the customer will be asked to pay."
          confirmLabel="Submit"
          pending={pending}
          onConfirm={submit}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </Card>
  );
}

function ConfirmFeeCard({ request, onDone }: { request: RequestDetail; onDone: () => void }) {
  const [pending, setPending] = useState(false);

  const submit = async () => {
    setPending(true);
    try {
      await apiRequest(`/operator/requests/${request._id}/confirm-fee`, { method: "PATCH" });
      toast.success("Final fee confirmed. The customer can now pay.");
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card
      title="Confirm final fee"
      description={`Waste is collected and weighed. Confirm the final fee of ${formatBDT(request.finalFee ?? 0)} to request payment from the customer.`}
    >
      <Button type="button" size="sm" onClick={submit} disabled={pending} className="bg-emerald-600 text-white hover:bg-emerald-700">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        Confirm final fee
      </Button>
    </Card>
  );
}

export function OperatorRequestDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useApiResource<RequestDetail>(`/operator/requests/${id}`);

  if (loading) return <TableSkeleton rows={5} />;
  if (error || !data) return <ErrorState message={error ?? "Request not found."} onRetry={reload} />;

  return (
    <div className="space-y-4">
      <Link href="/operator/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to assigned requests
      </Link>

      {data.status === "APPROVED" || data.status === "SCHEDULED" ? <ScheduleCard key={data.updatedAt} request={data} onDone={reload} /> : null}
      {data.status === "SCHEDULED" ? <CollectCard key={`collect-${data.updatedAt}`} request={data} onDone={reload} /> : null}
      {data.status === "COLLECTED" ? <ConfirmFeeCard key={`confirm-${data.updatedAt}`} request={data} onDone={reload} /> : null}

      <RequestDetailView request={data} viewer="OPERATOR" />
    </div>
  );
}
