"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/DataState";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { ConfirmDialog } from "@/components/dashboard/Dialog";
import { RequestDetailView } from "@/components/requests/RequestDetailView";
import { Button } from "@/components/ui/button";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { RequestDetail } from "@/lib/api-types";
import { formatBDT } from "@/lib/format";
import { useApiResource } from "@/lib/list-query";
import { CUSTOMER_CANCELLABLE } from "@/lib/request-ui";

type DialogKind = "cancel" | "pay" | null;

export function CustomerRequestDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useApiResource<RequestDetail>(`/requests/my/${id}`);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [pending, setPending] = useState(false);

  if (loading) return <TableSkeleton rows={5} />;
  if (error || !data) return <ErrorState message={error ?? "Request not found."} onRetry={reload} />;

  const cancel = async () => {
    setPending(true);
    try {
      await apiRequest(`/requests/my/${id}/cancel`, { method: "PATCH", body: JSON.stringify({}) });
      toast.success("Request cancelled.");
      setDialog(null);
      reload();
    } catch (cancelError) {
      toast.error(apiErrorMessage(cancelError));
      setDialog(null);
      reload();
    } finally {
      setPending(false);
    }
  };

  const pay = async () => {
    setPending(true);
    try {
      await apiRequest(`/requests/my/${id}/pay`, { method: "PATCH", body: JSON.stringify({}) });
      toast.success("Payment recorded. The operator will process the recycling next.");
      setDialog(null);
      reload();
    } catch (payError) {
      toast.error(apiErrorMessage(payError));
      setDialog(null);
      reload();
    } finally {
      setPending(false);
    }
  };

  const canPay = data.status === "AWAITING_PAYMENT" && data.finalFee !== null;

  return (
    <div className="space-y-4">
      <Link href="/dashboard/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to my requests
      </Link>

      <RequestDetailView
        request={data}
        viewer="CUSTOMER"
        actions={
          <>
            {canPay ? (
              <Button type="button" size="sm" onClick={() => setDialog("pay")} className="bg-emerald-600 text-white hover:bg-emerald-700">
                Pay {formatBDT(data.finalFee)}
              </Button>
            ) : null}
            {CUSTOMER_CANCELLABLE.includes(data.status) ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setDialog("cancel")} className="border-rose-200 text-rose-700 hover:bg-rose-50">
                Cancel request
              </Button>
            ) : null}
          </>
        }
      />

      {dialog === "cancel" ? (
        <ConfirmDialog
          title="Cancel this request?"
          message="The pickup will not take place. You can only cancel before collection starts."
          confirmLabel="Cancel request"
          destructive
          pending={pending}
          onConfirm={cancel}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {dialog === "pay" ? (
        <ConfirmDialog
          title="Confirm final fee payment"
          message={`Record a payment of ${formatBDT(data.finalFee)} for ${data.requestNumber}? This confirms the payment in the system and moves the request to recycling processing.`}
          confirmLabel={`Pay ${formatBDT(data.finalFee)}`}
          pending={pending}
          onConfirm={pay}
          onCancel={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
}
