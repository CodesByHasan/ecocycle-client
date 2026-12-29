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
import { useApiResource } from "@/lib/list-query";
import { CUSTOMER_CANCELLABLE } from "@/lib/request-ui";
import { PayNowButton } from "./PayNowButton";

export function CustomerRequestDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useApiResource<RequestDetail>(`/requests/my/${id}`);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  if (loading) return <TableSkeleton rows={5} />;
  if (error || !data) return <ErrorState message={error ?? "Request not found."} onRetry={reload} />;

  const cancel = async () => {
    setPending(true);
    try {
      await apiRequest(`/requests/my/${id}/cancel`, { method: "PATCH", body: JSON.stringify({}) });
      toast.success("Request cancelled.");
      setConfirming(false);
      reload();
    } catch (cancelError) {
      toast.error(apiErrorMessage(cancelError));
      setConfirming(false);
      reload();
    } finally {
      setPending(false);
    }
  };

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
            {data.status === "AWAITING_PAYMENT" ? (
              <PayNowButton requestId={data._id} paymentStatus={data.paymentStatus} finalFee={data.finalFee} onChanged={reload} />
            ) : null}
            {CUSTOMER_CANCELLABLE.includes(data.status) ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(true)} className="border-rose-200 text-rose-700 hover:bg-rose-50">
                Cancel request
              </Button>
            ) : null}
          </>
        }
      />

      {confirming ? (
        <ConfirmDialog
          title="Cancel this request?"
          message="The pickup will not take place. You can only cancel before collection starts."
          confirmLabel="Cancel request"
          destructive
          pending={pending}
          onConfirm={cancel}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </div>
  );
}
