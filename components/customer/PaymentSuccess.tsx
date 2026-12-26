"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";
import type { PaymentView } from "@/lib/api-types";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";

const POLL_MS = 2500;
const MAX_ATTEMPTS = 24; // about one minute, enough to cover a delayed webhook or a waking server

type State = { kind: "checking" } | { kind: "done"; payment: PaymentView } | { kind: "timeout" } | { kind: "error" };

/**
 * The redirect proves nothing. Every poll asks the server to verify the session with Stripe,
 * and the page only shows "paid" once the server says the payment is PAID.
 */
export function PaymentSuccess() {
  const sessionId = useSearchParams().get("session_id");
  const [state, setState] = useState<State>(sessionId ? { kind: "checking" } : { kind: "error" });

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = async () => {
      attempts += 1;
      try {
        const payment = await apiRequest<PaymentView>(`/payments/session/${sessionId}/verify`, { method: "POST", body: "{}" });
        if (cancelled) return;
        if (payment.status !== "PENDING") {
          setState({ kind: "done", payment });
          return;
        }
      } catch {
        if (cancelled) return;
        if (attempts >= 3) {
          setState({ kind: "error" });
          return;
        }
      }

      if (attempts >= MAX_ATTEMPTS) setState({ kind: "timeout" });
      else timer = setTimeout(tick, POLL_MS);
    };

    void tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sessionId]);

  const links = (
    <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
      <Link href="/dashboard/requests" className={cn(buttonVariants(), "bg-emerald-600 text-white hover:bg-emerald-700")}>My requests</Link>
      <Link href="/dashboard/payments" className={buttonVariants({ variant: "outline" })}>Payment history</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      {state.kind === "checking" ? (
        <>
          <Loader2 className="mx-auto size-10 animate-spin text-emerald-600" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Confirming your payment...</h1>
          <p className="mt-1 text-sm text-slate-500">This usually takes a few seconds. Please keep this page open.</p>
        </>
      ) : null}

      {state.kind === "done" && state.payment.status === "PAID" ? (
        <>
          <CheckCircle2 className="mx-auto size-12 text-emerald-600" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Payment successful</h1>
          <p className="mt-1 text-sm text-slate-500">{formatBDT(state.payment.amount)} paid for {state.payment.requestNumber}.</p>
          {links}
        </>
      ) : null}

      {state.kind === "done" && state.payment.status !== "PAID" ? (
        <>
          <AlertCircle className="mx-auto size-12 text-amber-600" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Payment not completed</h1>
          <p className="mt-1 text-sm text-slate-500">This payment was not completed. You can try again from your request.</p>
          {links}
        </>
      ) : null}

      {state.kind === "timeout" ? (
        <>
          <AlertCircle className="mx-auto size-12 text-amber-600" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Still confirming</h1>
          <p className="mt-1 text-sm text-slate-500">We have not received the confirmation yet. It will update automatically; check your payment history shortly.</p>
          {links}
        </>
      ) : null}

      {state.kind === "error" ? (
        <>
          <AlertCircle className="mx-auto size-12 text-rose-600" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">We could not check this payment</h1>
          <p className="mt-1 text-sm text-slate-500">Open your payment history to see its current status.</p>
          {links}
        </>
      ) : null}
    </div>
  );
}
