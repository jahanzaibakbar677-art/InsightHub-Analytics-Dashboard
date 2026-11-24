import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { PlanSummary } from "@/types";
import { formatCurrency, formatPercent } from "@/utils/format";
import { safeDivide } from "@/utils/math";

export function PlanCards({ plans, totalMrr }: { plans: PlanSummary[] | null; totalMrr: number }) {
  if (!plans) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-56 rounded-xl" />
        ))}
      </div>
    );
  }

  const mostSubscribers = Math.max(...plans.map((plan) => plan.subscribers));

  return (
    <section aria-labelledby="plans-heading">
      <h2 id="plans-heading" className="mb-3 text-sm font-semibold">
        Subscription plans
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const share = safeDivide(plan.mrr, totalMrr) * 100;
          const isPopular = plan.subscribers === mostSubscribers;
          return (
            <Card key={plan.tier} className={cn("gap-4 px-5", isPopular && "border-primary/40 ring-1 ring-primary/20")}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{plan.tier}</h3>
                {isPopular && <Badge>Most subscribers</Badge>}
              </div>
              <p className="-mt-2 text-xs text-muted-foreground">{plan.description}</p>
              <p>
                <span className="text-2xl font-semibold tabular-nums">{formatCurrency(plan.monthlyPrice)}</span>
                <span className="text-sm text-muted-foreground"> / month</span>
              </p>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/60 p-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Subscribers</p>
                  <p className="font-semibold tabular-nums">{plan.subscribers}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">MRR · share</p>
                  <p className="font-semibold tabular-nums">
                    {formatCurrency(plan.mrr, { compact: true })}{" "}
                    <span className="text-xs font-normal text-muted-foreground">{formatPercent(share, 0)}</span>
                  </p>
                </div>
              </div>
              <ul className="flex flex-col gap-1.5 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-muted-foreground">
                    <Check className="size-3.5 text-success" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
