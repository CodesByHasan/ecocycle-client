"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ErrorState, LoadingState } from "@/components/dashboard/DataState";
import { Field } from "@/components/dashboard/Field";
import { ImageUploadField } from "@/components/dashboard/ImageUploadField";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { Area, Category, RequestDetail } from "@/lib/api-types";
import { formatBDT, roundMoney, todayInDhaka } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";
import { TIME_SLOTS } from "@/lib/request-ui";
import { cn } from "@/lib/utils";

const STEPS = ["Categories", "Quantities", "Pickup", "Review"] as const;

interface ItemForm {
  estimatedWeightKg: string;
  description: string;
  imageUrl: string | null;
}

// One form object holds every step, so going back and forth never loses data.
interface FormState {
  selected: string[];
  items: Record<string, ItemForm>;
  pickup: { address: string; areaId: string; preferredDate: string; preferredTimeSlot: string; instructions: string };
}

const INITIAL: FormState = {
  selected: [],
  items: {},
  pickup: { address: "", areaId: "", preferredDate: "", preferredTimeSlot: "", instructions: "" },
};

const weightSchema = z.coerce.number({ error: "Enter a valid weight" }).min(0.1, "Minimum weight is 0.1 kg").max(1000, "Maximum weight is 1000 kg");

function validateStep(step: number, state: FormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (step === 0 && state.selected.length === 0) errors.categories = "Select at least one waste category.";

  if (step === 1) {
    for (const id of state.selected) {
      const item = state.items[id];
      const weight = weightSchema.safeParse(item?.estimatedWeightKg);
      if (!weight.success) errors[`weight-${id}`] = weight.error.issues[0]?.message ?? "Enter a valid weight";
      if ((item?.description ?? "").length > 300) errors[`description-${id}`] = "Description must be 300 characters or fewer";
    }
  }

  if (step === 2) {
    const { address, areaId, preferredDate, preferredTimeSlot, instructions } = state.pickup;
    if (address.trim().length < 5) errors.address = "Enter the full pickup address (at least 5 characters).";
    if (!areaId) errors.areaId = "Select a service area.";
    if (!preferredDate) errors.preferredDate = "Choose a preferred date.";
    else if (preferredDate < todayInDhaka()) errors.preferredDate = "Preferred date cannot be in the past.";
    if (!preferredTimeSlot) errors.preferredTimeSlot = "Choose a time slot.";
    if (instructions.length > 500) errors.instructions = "Instructions must be 500 characters or fewer.";
  }

  return errors;
}

export function RequestPickupForm() {
  const categoriesRes = useApiResource<Category[]>("/categories", { public: true });
  const areasRes = useApiResource<Area[]>("/areas", { public: true });

  const [step, setStep] = useState(0);
  const [state, setState] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{ id: string; requestNumber: string } | null>(null);

  if (categoriesRes.loading || areasRes.loading) return <LoadingState label="Loading categories and areas..." />;
  if (categoriesRes.error || areasRes.error || !categoriesRes.data || !areasRes.data) {
    return <ErrorState message={categoriesRes.error ?? areasRes.error ?? "Could not load the form."} onRetry={() => { categoriesRes.reload(); areasRes.reload(); }} />;
  }

  const categories = categoriesRes.data;
  const areas = areasRes.data;
  const categoryById = new Map(categories.map((category) => [category._id, category]));

  if (created) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto size-12 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-bold text-slate-900">Request submitted</h2>
        <p className="mt-1 text-sm text-slate-500">Your request number is</p>
        <p className="mt-1 font-mono text-lg font-semibold text-slate-900">{created.requestNumber}</p>
        <p className="mt-3 text-sm text-slate-500">An admin will review it and assign an operator. You can follow its progress at any time.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href={`/dashboard/requests/${created.id}`} className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
            View request
          </Link>
          <Button type="button" variant="outline" onClick={() => { setState(INITIAL); setStep(0); setCreated(null); }}>
            Request another pickup
          </Button>
        </div>
      </div>
    );
  }

  const toggleCategory = (id: string) =>
    setState((current) => {
      const selected = current.selected.includes(id) ? current.selected.filter((value) => value !== id) : [...current.selected, id];
      const items = { ...current.items };
      if (!items[id]) items[id] = { estimatedWeightKg: "", description: "", imageUrl: null };
      return { ...current, selected, items };
    });

  const setItem = (id: string, patch: Partial<ItemForm>) =>
    setState((current) => ({ ...current, items: { ...current.items, [id]: { ...current.items[id], ...patch } } }));

  const setPickup = (patch: Partial<FormState["pickup"]>) => setState((current) => ({ ...current, pickup: { ...current.pickup, ...patch } }));

  const next = () => {
    const found = validateStep(step, state);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep((value) => value + 1);
  };

  const estimatedTotal = roundMoney(
    state.selected.reduce((sum, id) => {
      const weight = Number(state.items[id]?.estimatedWeightKg) || 0;
      return sum + roundMoney(weight * (categoryById.get(id)?.pricePerKg ?? 0));
    }, 0)
  );

  const submit = async () => {
    const found = { ...validateStep(0, state), ...validateStep(1, state), ...validateStep(2, state) };
    if (Object.keys(found).length > 0) {
      setErrors(found);
      toast.error("Please fix the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest<RequestDetail>("/requests", {
        method: "POST",
        body: JSON.stringify({
          items: state.selected.map((id) => ({
            categoryId: id,
            estimatedWeightKg: Number(state.items[id].estimatedWeightKg),
            ...(state.items[id].description.trim() ? { description: state.items[id].description.trim() } : {}),
            ...(state.items[id].imageUrl ? { imageUrl: state.items[id].imageUrl } : {}),
          })),
          pickup: {
            address: state.pickup.address.trim(),
            areaId: state.pickup.areaId,
            preferredDate: state.pickup.preferredDate,
            preferredTimeSlot: state.pickup.preferredTimeSlot,
            ...(state.pickup.instructions.trim() ? { instructions: state.pickup.instructions.trim() } : {}),
          },
        }),
      });
      toast.success("Collection request submitted.");
      setCreated({ id: result._id, requestNumber: result.requestNumber });
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const area = areas.find((value) => value._id === state.pickup.areaId);

  return (
    <div className="mx-auto max-w-3xl">
      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((label, index) => (
          <li key={label} className="flex flex-col items-center gap-1.5 text-center">
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full border text-xs font-semibold",
                index < step ? "border-emerald-600 bg-emerald-600 text-white" : index === step ? "border-emerald-600 text-emerald-700" : "border-slate-300 text-slate-400"
              )}
              aria-current={index === step ? "step" : undefined}
            >
              {index < step ? <Check className="size-4" aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn("text-xs font-medium", index === step ? "text-slate-900" : "text-slate-500")}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {step === 0 ? (
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Which waste do you have?</h2>
            <p className="mt-1 text-sm text-slate-500">Select one or more categories.</p>
            {errors.categories ? <p role="alert" className="mt-2 text-sm text-rose-600">{errors.categories}</p> : null}
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {categories.map((category) => {
                const selected = state.selected.includes(category._id);
                return (
                  <li key={category._id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCategory(category._id)}
                      className={cn("flex w-full gap-3 rounded-xl border p-3 text-left transition-colors", selected ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600" : "border-slate-200 hover:border-slate-300")}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={category.imageUrl} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-semibold text-slate-900">
                          {category.name}
                          {selected ? <Check className="size-4 text-emerald-600" aria-hidden="true" /> : null}
                        </span>
                        <span className="block text-xs text-emerald-700">{formatBDT(category.pricePerKg)} / kg</span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-slate-500">{category.description}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">How much of each?</h2>
              <p className="mt-1 text-sm text-slate-500">Estimates are used for the initial price. The operator records the actual weight after collection.</p>
            </div>
            {state.selected.map((id) => {
              const category = categoryById.get(id);
              const item = state.items[id];
              return (
                <fieldset key={id} className="space-y-3 rounded-xl border border-slate-200 p-4">
                  <legend className="px-1 text-sm font-semibold text-slate-900">{category?.name}</legend>
                  <Field id={`weight-${id}`} label="Estimated weight (kg)" error={errors[`weight-${id}`]}>
                    <Input id={`weight-${id}`} type="number" inputMode="decimal" step="0.1" min="0.1" value={item.estimatedWeightKg} onChange={(event) => setItem(id, { estimatedWeightKg: event.target.value })} aria-invalid={!!errors[`weight-${id}`]} />
                  </Field>
                  <Field id={`description-${id}`} label="Description (optional)" error={errors[`description-${id}`]}>
                    <Textarea id={`description-${id}`} value={item.description} onChange={(event) => setItem(id, { description: event.target.value })} />
                  </Field>
                  <ImageUploadField label="Waste photo" purpose="waste" optional value={item.imageUrl} onChange={(url) => setItem(id, { imageUrl: url })} />
                </fieldset>
              );
            })}
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Where and when?</h2>
            <Field id="address" label="Pickup address" error={errors.address}>
              <Textarea id="address" value={state.pickup.address} onChange={(event) => setPickup({ address: event.target.value })} aria-invalid={!!errors.address} />
            </Field>
            <Field id="areaId" label="Service area" error={errors.areaId}>
              <Select id="areaId" value={state.pickup.areaId} onChange={(event) => setPickup({ areaId: event.target.value })} aria-invalid={!!errors.areaId}>
                <option value="">Select an area</option>
                {areas.map((value) => (
                  <option key={value._id} value={value._id}>{value.name}, {value.city}</option>
                ))}
              </Select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="preferredDate" label="Preferred date" error={errors.preferredDate}>
                <Input id="preferredDate" type="date" min={todayInDhaka()} value={state.pickup.preferredDate} onChange={(event) => setPickup({ preferredDate: event.target.value })} aria-invalid={!!errors.preferredDate} />
              </Field>
              <Field id="preferredTimeSlot" label="Preferred time slot" error={errors.preferredTimeSlot}>
                <Select id="preferredTimeSlot" value={state.pickup.preferredTimeSlot} onChange={(event) => setPickup({ preferredTimeSlot: event.target.value })} aria-invalid={!!errors.preferredTimeSlot}>
                  <option value="">Select a time slot</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field id="instructions" label="Additional instructions (optional)" error={errors.instructions}>
              <Textarea id="instructions" value={state.pickup.instructions} onChange={(event) => setPickup({ instructions: event.target.value })} />
            </Field>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-slate-900">Review your request</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Category</th>
                    <th className="py-2 pr-3 font-semibold">Est. weight</th>
                    <th className="py-2 pr-3 font-semibold">Unit price</th>
                    <th className="py-2 text-right font-semibold">Est. fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.selected.map((id) => {
                    const category = categoryById.get(id);
                    const weight = Number(state.items[id].estimatedWeightKg) || 0;
                    return (
                      <tr key={id}>
                        <td className="py-2.5 pr-3 font-medium text-slate-900">{category?.name}</td>
                        <td className="py-2.5 pr-3">{weight} kg</td>
                        <td className="py-2.5 pr-3">{formatBDT(category?.pricePerKg ?? 0)}</td>
                        <td className="py-2.5 text-right">{formatBDT(roundMoney(weight * (category?.pricePerKg ?? 0)))}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200">
                    <td colSpan={3} className="py-3 font-semibold text-slate-900">Estimated collection fee</td>
                    <td className="py-3 text-right text-base font-bold text-slate-900">{formatBDT(estimatedTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <dl className="space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Address</dt><dd className="text-right font-medium">{state.pickup.address}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Area</dt><dd className="font-medium">{area ? `${area.name}, ${area.city}` : "—"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Date and time</dt><dd className="font-medium">{state.pickup.preferredDate} · {state.pickup.preferredTimeSlot}</dd></div>
            </dl>
            <p className="text-xs text-slate-500">This is an estimate. The final fee is calculated from the actual collected weight and the prices shown here.</p>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <Button type="button" variant="outline" disabled={step === 0 || submitting} onClick={() => { setErrors({}); setStep((value) => value - 1); }}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={next} className="bg-emerald-600 text-white hover:bg-emerald-700">
              Next <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button type="button" disabled={submitting} onClick={submit} className="bg-emerald-600 text-white hover:bg-emerald-700">
              {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {submitting ? "Submitting..." : "Submit request"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
