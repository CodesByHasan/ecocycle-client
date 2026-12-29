import type { PaymentAttemptStatus, PaymentStatus, RequestStatus } from "./api-types";

export const TIME_SLOTS = ["08:00-12:00", "12:00-16:00", "16:00-20:00"] as const;

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SCHEDULED: "Scheduled",
  COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const REQUEST_STATUS_STYLES: Record<RequestStatus, string> = {
  REQUESTED: "border-sky-200 bg-sky-50 text-sky-700",
  APPROVED: "border-indigo-200 bg-indigo-50 text-indigo-700",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-700",
  SCHEDULED: "border-violet-200 bg-violet-50 text-violet-700",
  COLLECTED: "border-cyan-200 bg-cyan-50 text-cyan-700",
  AWAITING_PAYMENT: "border-amber-200 bg-amber-50 text-amber-700",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
  COMPLETED: "border-emerald-300 bg-emerald-100 text-emerald-800",
  CANCELLED: "border-slate-200 bg-slate-100 text-slate-600",
};

export const REQUEST_STATUS_OPTIONS = Object.entries(REQUEST_STATUS_LABELS) as [RequestStatus, string][];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid",
  PENDING: "Payment pending",
  PAID: "Paid",
  FAILED: "Payment failed",
};

export const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  UNPAID: "border-slate-200 bg-slate-50 text-slate-600",
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
  FAILED: "border-rose-200 bg-rose-50 text-rose-700",
};

export const PAYMENT_STATUS_OPTIONS = Object.entries(PAYMENT_STATUS_LABELS) as [PaymentStatus, string][];

export const CUSTOMER_CANCELLABLE: RequestStatus[] = ["REQUESTED", "APPROVED", "SCHEDULED"];
export const ADMIN_REJECTABLE: RequestStatus[] = ["REQUESTED", "APPROVED", "SCHEDULED"];
export const ADMIN_CANCELLABLE: RequestStatus[] = ["REQUESTED", "APPROVED", "SCHEDULED"];
export const ADMIN_REASSIGNABLE: RequestStatus[] = ["APPROVED", "SCHEDULED"];

export const SORT_OPTIONS: [string, string][] = [
  ["-createdAt", "Newest first"],
  ["createdAt", "Oldest first"],
  ["-estimatedFee", "Highest fee"],
  ["estimatedFee", "Lowest fee"],
  ["pickup.preferredDate", "Pickup date (earliest)"],
  ["-pickup.preferredDate", "Pickup date (latest)"],
];

export const ATTEMPT_STATUS_LABELS: Record<PaymentAttemptStatus, string> = {
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

export const ATTEMPT_STATUS_STYLES: Record<PaymentAttemptStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-700",
  FAILED: "border-rose-200 bg-rose-50 text-rose-700",
  CANCELLED: "border-slate-200 bg-slate-100 text-slate-600",
  EXPIRED: "border-slate-200 bg-slate-100 text-slate-600",
};

export const ATTEMPT_STATUS_OPTIONS = Object.entries(ATTEMPT_STATUS_LABELS) as [PaymentAttemptStatus, string][];
