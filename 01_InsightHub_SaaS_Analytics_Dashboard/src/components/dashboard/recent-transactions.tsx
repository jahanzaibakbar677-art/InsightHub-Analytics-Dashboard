"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TableRowsSkeleton } from "@/components/shared/data-table-parts";
import { CustomerAvatar } from "@/components/shared/customer-avatar";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { salesService } from "@/services/sales.service";
import { formatCurrency, formatDate } from "@/utils/format";

export function RecentTransactions({ className }: { className?: string }) {
  const { data, error, isLoading, refetch } = useApiQuery(salesService.list({ pageSize: 6 }));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Recent transactions</CardTitle>
        <CardDescription>The latest orders across all products</CardDescription>
        <CardAction>
          <Button asChild variant="ghost" size="sm">
            <Link href="/sales">
              View all
              <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Customer</TableHead>
              <TableHead className="hidden md:table-cell">Product</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading || !data ? (
              <TableRowsSkeleton rows={6} columns={5} />
            ) : data.items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5}>
                  <EmptyState title="No transactions yet" />
                </TableCell>
              </TableRow>
            ) : (
              data.items.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <Link
                      href={`/customers/${transaction.customerId}`}
                      className="flex items-center gap-3 rounded outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/40"
                    >
                      <CustomerAvatar name={transaction.customerName} seed={transaction.customerId} />
                      <span className="flex flex-col">
                        <span className="font-medium">{transaction.customerName}</span>
                        <span className="text-xs text-muted-foreground">{transaction.orderNumber}</span>
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{transaction.productName}</TableCell>
                  <TableCell>
                    <StatusBadge status={transaction.status} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(transaction.createdAt)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatCurrency(transaction.amount)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
