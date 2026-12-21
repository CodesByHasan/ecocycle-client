import type { ReactNode } from "react";
import type { RequestDetail } from "@/lib/api-types";
import { formatBDT, formatDateOnly, formatDateTime, formatKg, roundMoney } from "@/lib/format";
import { PaymentStatusBadge, RequestStatusBadge } from "./RequestBadges";
import { RequestTimeline } from "./RequestTimeline";

type Viewer = "CUSTOMER" | "OPERATOR" | "ADMIN";

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-3 space-y-2 text-sm">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-slate-500">{label}</span>
      <span className="min-w-0 text-right font-medium break-words text-slate-800">{value}</span>
    </div>
  );
}

export function RequestDetailView({ request, viewer, actions }: { request: RequestDetail; viewer: Viewer; actions?: ReactNode }) {
  const collected = request.items.every((item) => item.actualWeightKg !== null);
  const recycling = request.recyclingDetails;
  const recyclingTotal = recycling ? recycling.recycledWeightKg + recycling.nonRecycledWeightKg : 0;
  const recycledPercent = recycling && recyclingTotal > 0 ? Math.round((recycling.recycledWeightKg / recyclingTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">Collection request</p>
          <h1 className="font-mono text-xl font-bold tracking-tight text-slate-900">{request.requestNumber}</h1>
          <p className="mt-1 text-xs text-slate-500">Submitted {formatDateTime(request.createdAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge status={request.paymentStatus} />
          {actions}
        </div>
      </div>

      {request.rejectionReason ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <p className="font-semibold">Rejected</p>
          <p className="mt-0.5">{request.rejectionReason}</p>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <InfoCard title="Waste items">
            <div className="-mx-4 overflow-x-auto px-4">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Category</th>
                    <th className="py-2 pr-3 font-semibold">Price / kg</th>
                    <th className="py-2 pr-3 font-semibold">Estimated</th>
                    <th className="py-2 pr-3 font-semibold">Actual</th>
                    <th className="py-2 text-right font-semibold">{collected ? "Final" : "Estimate"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {request.items.map((item) => {
                    const weight = item.actualWeightKg ?? item.estimatedWeightKg;
                    return (
                      <tr key={item.categoryId}>
                        <td className="py-2.5 pr-3">
                          <p className="font-medium text-slate-900">{item.categoryName}</p>
                          {item.description ? <p className="text-xs text-slate-500">{item.description}</p> : null}
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.imageUrl} alt="" className="mt-1 size-12 rounded-md border border-slate-200 object-cover" />
                          ) : null}
                        </td>
                        <td className="py-2.5 pr-3">{formatBDT(item.pricePerKg)}</td>
                        <td className="py-2.5 pr-3">{formatKg(item.estimatedWeightKg)}</td>
                        <td className="py-2.5 pr-3">{formatKg(item.actualWeightKg)}</td>
                        <td className="py-2.5 text-right font-medium">{formatBDT(roundMoney(weight * item.pricePerKg))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </InfoCard>

          <InfoCard title="Pickup details">
            <Row label="Address" value={request.pickup.address} />
            <Row label="Area" value={`${request.pickup.areaName}, ${request.pickup.city}`} />
            <Row label="Preferred" value={`${formatDateOnly(request.pickup.preferredDate)} · ${request.pickup.preferredTimeSlot}`} />
            <Row label="Confirmed schedule" value={request.schedule ? `${formatDateOnly(request.schedule.date)} · ${request.schedule.timeSlot}` : "Not scheduled yet"} />
            {request.pickup.instructions ? <Row label="Instructions" value={request.pickup.instructions} /> : null}
          </InfoCard>

          {request.collectionDetails ? (
            <InfoCard title="Collection">
              <Row label="Collected on" value={formatDateTime(request.collectionDetails.collectedAt)} />
              {request.collectionDetails.notes ? <Row label="Notes" value={request.collectionDetails.notes} /> : null}
              {request.collectionDetails.proofImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={request.collectionDetails.proofImageUrl} alt="Collection proof" className="mt-2 max-h-48 rounded-lg border border-slate-200 object-cover" />
              ) : null}
            </InfoCard>
          ) : null}

          <InfoCard title="Recycling summary">
            {recycling ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3">
                    <p className="text-xs font-medium text-emerald-700">Recycled</p>
                    <p className="mt-1 text-base font-bold text-emerald-900">{formatKg(recycling.recycledWeightKg)}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-500">Non-recycled</p>
                    <p className="mt-1 text-base font-bold text-slate-800">{formatKg(recycling.nonRecycledWeightKg)}</p>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Recycling rate</span>
                    <span className="font-semibold text-emerald-700">{recycledPercent}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${recycledPercent}% recycled`}>
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${recycledPercent}%` }} />
                  </div>
                </div>
                {recycling.centerName ? <Row label="Recycling center" value={recycling.centerName} /> : null}
                <Row label="Processed on" value={formatDateTime(recycling.processedAt)} />
                {recycling.notes ? <Row label="Notes" value={recycling.notes} /> : null}
              </div>
            ) : (
              <p className="text-slate-500">The recycled and non-recycled quantities appear here after the waste has been processed.</p>
            )}
          </InfoCard>
        </div>

        <div className="space-y-4">
          <InfoCard title="Fees">
            <Row label="Estimated fee" value={formatBDT(request.estimatedFee)} />
            <Row label="Final fee" value={request.finalFee === null ? "After collection" : formatBDT(request.finalFee)} />
            <Row label="Total weight" value={formatKg(request.totalActualKg ?? request.totalEstimatedKg)} />
            {request.paymentDetails ? (
              <>
                <Row label="Amount paid" value={formatBDT(request.paymentDetails.amount)} />
                <Row label="Paid on" value={formatDateTime(request.paymentDetails.paidAt)} />
              </>
            ) : null}
            <p className="pt-1 text-xs text-slate-500">The final fee uses the actual collected weight and the prices saved when the request was made.</p>
          </InfoCard>

          {viewer !== "CUSTOMER" ? (
            <InfoCard title="Customer">
              <Row label="Name" value={request.customer.name} />
              <Row label="Phone" value={request.customer.phone ?? "—"} />
              <Row label="Email" value={request.customer.email ?? "—"} />
            </InfoCard>
          ) : null}

          {viewer !== "OPERATOR" ? (
            <InfoCard title="Assigned operator">
              {request.operator ? (
                <>
                  <Row label="Name" value={request.operator.name} />
                  <Row label="Phone" value={request.operator.phone ?? "—"} />
                </>
              ) : (
                <p className="text-slate-500">No operator assigned yet.</p>
              )}
            </InfoCard>
          ) : null}

          <InfoCard title="Progress">
            <RequestTimeline history={request.statusHistory} />
          </InfoCard>
        </div>
      </div>
    </div>
  );
}
