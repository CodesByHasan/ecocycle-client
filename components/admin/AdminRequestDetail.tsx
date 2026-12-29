"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/dashboard/DataState";
import { TableSkeleton } from "@/components/dashboard/DataTable";
import { Dialog } from "@/components/dashboard/Dialog";
import { Field } from "@/components/dashboard/Field";
import { RequestDetailView } from "@/components/requests/RequestDetailView";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { OperatorItem, RequestDetail } from "@/lib/api-types";
import { useApiList, useApiResource } from "@/lib/list-query";
import { ADMIN_CANCELLABLE, ADMIN_REASSIGNABLE, ADMIN_REJECTABLE } from "@/lib/request-ui";

type DialogKind = "approve" | "reassign" | "reject" | "cancel" | null;

function AssignDialog({ requestId, mode, onClose, onDone }: { requestId: string; mode: "approve" | "reassign"; onClose: () => void; onDone: () => void }) {
  const operators = useApiList<OperatorItem>("/admin/operators", "status=ACTIVE&limit=100&sort=name");
  const [operatorId, setOperatorId] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!operatorId) {
      toast.error("Select an operator.");
      return;
    }
    setPending(true);
    try {
      await apiRequest(`/admin/requests/${requestId}/${mode}`, { method: "PATCH", body: JSON.stringify({ operatorId }) });
      toast.success(mode === "approve" ? "Request approved and operator assigned." : "Operator reassigned.");
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog title={mode === "approve" ? "Approve and assign operator" : "Reassign operator"} onClose={onClose}>
      <div className="space-y-4">
        <Field id="operator" label="Active operator" hint={operators.error ?? undefined}>
          <Select id="operator" value={operatorId} onChange={(event) => setOperatorId(event.target.value)} disabled={operators.loading}>
            <option value="">{operators.loading ? "Loading operators..." : "Select an operator"}</option>
            {operators.rows.map((operator) => (
              <option key={operator._id} value={operator._id}>{operator.name} — {operator.email}</option>
            ))}
          </Select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" disabled={pending} onClick={submit} className="bg-emerald-600 text-white hover:bg-emerald-700">
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            {mode === "approve" ? "Approve request" : "Reassign"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function RejectDialog({ requestId, onClose, onDone }: { requestId: string; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (reason.trim().length < 3) {
      toast.error("Enter a rejection reason (at least 3 characters).");
      return;
    }
    setPending(true);
    try {
      await apiRequest(`/admin/requests/${requestId}/reject`, { method: "PATCH", body: JSON.stringify({ reason: reason.trim() }) });
      toast.success("Request rejected.");
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog title="Reject request" onClose={onClose}>
      <div className="space-y-4">
        <Field id="reason" label="Rejection reason" hint="The customer will see this reason.">
          <Textarea id="reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" disabled={pending} onClick={submit} className="bg-rose-600 text-white hover:bg-rose-700">
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Reject request
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function CancelDialog({ requestId, onClose, onDone }: { requestId: string; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async () => {
    setPending(true);
    try {
      await apiRequest(`/admin/requests/${requestId}/cancel`, {
        method: "PATCH",
        body: JSON.stringify(reason.trim() ? { reason: reason.trim() } : {}),
      });
      toast.success("Request cancelled.");
      onDone();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog title="Cancel request" onClose={onClose}>
      <div className="space-y-4">
        <Field id="cancel-reason" label="Cancellation reason (optional)" hint="The customer will see this reason.">
          <Textarea id="cancel-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={300} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={pending}>Back</Button>
          <Button type="button" onClick={submit} disabled={pending} className="bg-rose-600 text-white hover:bg-rose-700">
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Cancel request
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function AdminRequestDetail({ id }: { id: string }) {
  const { data, error, loading, reload } = useApiResource<RequestDetail>(`/admin/requests/${id}`);
  const [dialog, setDialog] = useState<DialogKind>(null);

  if (loading) return <TableSkeleton rows={5} />;
  if (error || !data) return <ErrorState message={error ?? "Request not found."} onRetry={reload} />;

  const done = () => {
    setDialog(null);
    reload();
  };

  return (
    <div className="space-y-4">
      <Link href="/admin/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to requests
      </Link>

      <RequestDetailView
        request={data}
        viewer="ADMIN"
        actions={
          <>
            {data.status === "REQUESTED" ? (
              <Button type="button" size="sm" onClick={() => setDialog("approve")} className="bg-emerald-600 text-white hover:bg-emerald-700">
                Approve &amp; assign
              </Button>
            ) : null}
            {ADMIN_REASSIGNABLE.includes(data.status) ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setDialog("reassign")}>Reassign operator</Button>
            ) : null}
            {ADMIN_REJECTABLE.includes(data.status) ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setDialog("reject")} className="border-rose-200 text-rose-700 hover:bg-rose-50">
                Reject
              </Button>
            ) : null}
            {ADMIN_CANCELLABLE.includes(data.status) ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setDialog("cancel")} className="border-rose-200 text-rose-700 hover:bg-rose-50">
                Cancel
              </Button>
            ) : null}
          </>
        }
      />

      {dialog === "approve" || dialog === "reassign" ? <AssignDialog requestId={id} mode={dialog} onClose={() => setDialog(null)} onDone={done} /> : null}
      {dialog === "reject" ? <RejectDialog requestId={id} onClose={() => setDialog(null)} onDone={done} /> : null}
      {dialog === "cancel" ? <CancelDialog requestId={id} onClose={() => setDialog(null)} onDone={done} /> : null}
    </div>
  );
}
