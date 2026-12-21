import { Badge } from "@/components/ui/badge";
import type { PaymentStatus, RequestStatus } from "@/lib/api-types";
import { PAYMENT_STATUS_LABELS, PAYMENT_STATUS_STYLES, REQUEST_STATUS_LABELS, REQUEST_STATUS_STYLES } from "@/lib/request-ui";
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
