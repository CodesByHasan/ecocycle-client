"use client";

import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage, apiRequest } from "@/lib/api";
import type { PaymentStatus } from "@/lib/api-types";

interface Props {
  requestId: string;
  paymentStatus: PaymentStatus;
  finalFee: number | null;
  onChanged: () => void;
}

// Stripe rejects checkouts below its minimum, so small fees are charged at this floor.
const MIN_CHECKOUT_AMOUNT_BDT = 70;

/** Starts (or resumes) Stripe Checkout. The amount and payer come from the server, not this button. */
export function PayNowButton({ requestId, paymentStatus, finalFee, onChanged }: Props) {
  const [pending, setPending] = useState(false);

  const pay = async () => {
    setPending(true);
    try {
      const result = await apiRequest<{ url: string | null; paid: boolean }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ requestId }),
      });

      if (result.url) {
        window.location.assign(result.url);
        return; // keep the spinner while the browser leaves
      }

      toast.success("Payment completed.");
      onChanged();
    } catch (error) {
      toast.error(apiErrorMessage(error));
      onChanged();
    }
    setPending(false);
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
    <Button type="button" size="sm" disabled={pending} onClick={pay} className="bg-emerald-600 text-white hover:bg-emerald-700">
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <CreditCard className="size-4" aria-hidden="true" />}
      {pending ? "Please wait..." : paymentStatus === "FAILED" ? "Retry payment" : "Pay now"}
    </Button>
    {finalFee !== null && finalFee > 0 && finalFee < MIN_CHECKOUT_AMOUNT_BDT ? (
      <span className="text-xs text-slate-500">Minimum service charge for online payment is ৳{MIN_CHECKOUT_AMOUNT_BDT}.</span>
    ) : null}
    </span>
  );
}
