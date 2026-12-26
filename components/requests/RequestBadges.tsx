import { Badge } from "@/components/ui/badge";
import type { PaymentAttemptStatus, PaymentStatus, RequestStatus } from "@/lib/api-types";
import {
  ATTEMPT_STATUS_LABELS,
  ATTEMPT_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
  REQUEST_STATUS_LABELS,
  REQUEST_STATUS_STYLES,
} from "@/lib/request-ui";
import { cn } from "@/lib/utils";

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", REQUEST_STATUS_STYLES[status])}>
      {REQUEST_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", PAYMENT_STATUS_STYLES[status])}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function AttemptStatusBadge({ status }: { status: PaymentAttemptStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", ATTEMPT_STATUS_STYLES[status])}>
      {ATTEMPT_STATUS_LABELS[status]}
    </Badge>
  );
}
