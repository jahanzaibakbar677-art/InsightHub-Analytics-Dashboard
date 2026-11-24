import { Badge, type BadgeVariant } from "@/components/ui/badge";
import type { CustomerStatus, ProductStatus, SubscriptionStatus, TransactionStatus } from "@/types";
import { humanize } from "@/utils/format";

type AnyStatus = CustomerStatus | SubscriptionStatus | TransactionStatus | ProductStatus;

const VARIANTS: Record<AnyStatus, BadgeVariant> = {
  active: "success",
  completed: "success",
  trialing: "info",
  pending: "warning",
  past_due: "warning",
  draft: "neutral",
  refunded: "neutral",
  churned: "destructive",
  cancelled: "destructive",
  failed: "destructive",
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  return (
    <Badge variant={VARIANTS[status]}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {humanize(status)}
    </Badge>
  );
}
