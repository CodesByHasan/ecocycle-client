"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Info, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
import type { PaymentView } from "@/lib/api-types";
import { cn } from "@/lib/utils";

export function PaymentCancelled() {
  const requestId = useSearchParams().get("request_id");
  const [done, setDone] = useState(!requestId);
  const [payment, setPayment] = useState<PaymentView | null>(null);

  useEffect(() => {
    if (!requestId) return;
    // Closes the open checkout so it cannot be paid later; the server keeps the request retryable.
    apiRequest<PaymentView | null>(`/payments/requests/${requestId}/abandon`, { method: "POST", body: "{}" })
      .then((result) => setPayment(result))
      .catch(() => undefined)
      .finally(() => setDone(true));
  }, [requestId]);

  if (!done) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-14 text-sm text-slate-500">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Closing checkout...
      </div>
    );
  }

  const paid = payment?.status === "PAID";

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <Info className="mx-auto size-12 text-slate-500" aria-hidden="true" />
      <h1 className="mt-4 text-xl font-bold text-slate-900">{paid ? "Payment was completed" : "Checkout closed"}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {paid ? "Your payment went through before you left. No further action is needed." : "No money was taken. You can pay again whenever you are ready."}
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link href={requestId ? `/dashboard/requests/${requestId}` : "/dashboard/requests"} className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>
          {paid ? "View request" : "Back to request"}
        </Link>
        <Link href="/dashboard/payments" className={buttonVariants({ variant: "outline" })}>Payment history</Link>
      </div>
    </div>
  );
}
