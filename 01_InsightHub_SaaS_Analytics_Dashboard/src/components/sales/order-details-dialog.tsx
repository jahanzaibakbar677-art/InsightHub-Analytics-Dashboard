"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Transaction, TransactionStatus } from "@/types";
import { formatCurrency, formatDateTime, humanize } from "@/utils/format";

const STATUS_NOTES: Record<TransactionStatus, string> = {
  completed: "Payment captured successfully.",
  pending: "Payment is still processing with the provider.",
  refunded: "The full amount was returned to the customer.",
  failed: "The charge was declined and no money was collected.",
};

interface OrderDetailsDialogProps {
  transaction: Transaction | null;
  onOpenChange: (open: boolean) => void;
}

export function OrderDetailsDialog({ transaction, onOpenChange }: OrderDetailsDialogProps) {
  return (
    <Dialog open={transaction !== null} onOpenChange={onOpenChange}>
      {transaction && (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              Order {transaction.orderNumber}
              <StatusBadge status={transaction.status} />
            </DialogTitle>
            <DialogDescription>{formatDateTime(transaction.createdAt)}</DialogDescription>
          </DialogHeader>

          <section aria-label="Customer" className="rounded-lg border p-4 text-sm">
            <p className="font-medium">{transaction.customerName}</p>
            <p className="text-muted-foreground">{transaction.customerEmail}</p>
          </section>

          <section aria-label="Line items" className="text-sm">
            <div className="flex items-start justify-between gap-4 border-b pb-3">
              <div>
                <p className="font-medium">{transaction.productName}</p>
                <p className="text-muted-foreground">
                  {transaction.category} · {transaction.quantity} × {formatCurrency(transaction.unitPrice, { cents: true })}
                </p>
              </div>
              <p className="font-medium tabular-nums">{formatCurrency(transaction.amount, { cents: true })}</p>
            </div>
            <dl className="flex flex-col gap-2 pt-3">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Payment method</dt>
                <dd>{humanize(transaction.paymentMethod)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Transaction ID</dt>
                <dd className="font-mono text-xs">{transaction.id}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatCurrency(transaction.amount, { cents: true })}</dd>
              </div>
            </dl>
          </section>

          <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">{STATUS_NOTES[transaction.status]}</p>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
            <Button asChild>
              <Link href={`/customers/${transaction.customerId}`}>
                View customer
                <ExternalLink />
              </Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
