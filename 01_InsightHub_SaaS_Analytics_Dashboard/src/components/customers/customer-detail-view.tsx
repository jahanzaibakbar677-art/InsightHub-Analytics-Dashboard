"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CreditCard,
  DollarSign,
  Mail,
  MapPin,
  Repeat,
  ShoppingBag,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { CustomerAvatar } from "@/components/shared/customer-avatar";
import { MetricCard, MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { DATA_SNAPSHOT_DATE } from "@/lib/constants";
import { customersService } from "@/services/customers.service";
import { formatCurrency, formatDate, formatRelativeTime, humanize } from "@/utils/format";

function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 mb-4 text-muted-foreground">
      <Link href="/customers">
        <ArrowLeft />
        All customers
      </Link>
    </Button>
  );
}

export function CustomerDetailView({ customerId }: { customerId: string }) {
  const { data, error, isLoading, refetch } = useApiQuery(customersService.detail(customerId));

  if (error) {
    return (
      <>
        <BackLink />
        <Card>
          {error.status === 404 ? (
            <EmptyState
              icon={UserX}
              title="Customer not found"
              description={`No customer with the ID "${customerId}" exists.`}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href="/customers">Browse customers</Link>
                </Button>
              }
            />
          ) : (
            <ErrorState message={error.message} onRetry={refetch} />
          )}
        </Card>
      </>
    );
  }

  if (isLoading || !data) {
    return (
      <div aria-busy="true">
        <BackLink />
        <div className="mb-6 flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <MetricGrid>
          {Array.from({ length: 4 }, (_, index) => (
            <MetricCardSkeleton key={index} />
          ))}
        </MetricGrid>
      </div>
    );
  }

  const { customer, subscription, transactions } = data;
  const completed = transactions.filter((transaction) => transaction.status === "completed");
  const averageOrder = completed.length ? customer.lifetimeValue / completed.length : 0;

  return (
    <>
      <BackLink />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <CustomerAvatar name={customer.name} seed={customer.id} className="size-14 text-base" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{customer.name}</h1>
              <StatusBadge status={customer.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {customer.company} · Customer ID <span className="font-mono">{customer.id}</span>
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <a href={`mailto:${customer.email}`}>
            <Mail />
            Email customer
          </a>
        </Button>
      </div>

      <MetricGrid className="mb-6">
        <MetricCard label="Lifetime value" value={formatCurrency(customer.lifetimeValue)} icon={DollarSign} hint="Completed payments" />
        <MetricCard label="Current MRR" value={formatCurrency(customer.mrr)} icon={Repeat} hint={`${customer.plan} · ${customer.billingInterval}`} />
        <MetricCard label="Orders" value={customer.orders.toLocaleString("en-US")} icon={ShoppingBag} hint="Excluding failed payments" />
        <MetricCard label="Avg. payment" value={formatCurrency(averageOrder)} icon={CreditCard} hint={`via ${humanize(customer.paymentMethod)}`} />
      </MetricGrid>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-4">
                <DetailRow icon={Mail} label="Email" value={customer.email} />
                <DetailRow icon={Building2} label="Company" value={customer.company} />
                <DetailRow icon={MapPin} label="Country" value={customer.country} />
                <DetailRow icon={CalendarDays} label="Customer since" value={formatDate(customer.joinedAt, "long")} />
                <DetailRow
                  icon={CalendarDays}
                  label="Last active"
                  value={formatRelativeTime(customer.lastActiveAt, DATA_SNAPSHOT_DATE)}
                />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscription</CardTitle>
              <CardDescription>{subscription ? subscription.id : "No subscription on file"}</CardDescription>
            </CardHeader>
            {subscription && (
              <CardContent className="flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Plan</span>
                  <Badge variant="outline">{subscription.plan}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <StatusBadge status={subscription.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Billing</span>
                  <span className="font-medium capitalize">{subscription.billingInterval}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Plan MRR</span>
                  <span className="font-medium tabular-nums">{formatCurrency(subscription.mrr)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Started</span>
                  <span className="font-medium">{formatDate(subscription.startedAt)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">{subscription.cancelledAt ? "Cancelled" : "Renews"}</span>
                  <span className="font-medium">
                    {subscription.cancelledAt
                      ? formatDate(subscription.cancelledAt)
                      : subscription.renewsAt
                        ? formatDate(subscription.renewsAt)
                        : "—"}
                  </span>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        <Card className="gap-0 pb-0 xl:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle>Payment history</CardTitle>
            <CardDescription>
              {transactions.length.toLocaleString("en-US")} transactions in the reporting window
            </CardDescription>
          </CardHeader>
          {transactions.length === 0 ? (
            <EmptyState
              title="No transactions yet"
              description={customer.status === "trialing" ? "This customer is still in their free trial." : undefined}
            />
          ) : (
            <div className="max-h-[560px] overflow-y-auto border-t">
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Order</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono text-xs">{transaction.orderNumber}</TableCell>
                      <TableCell>{transaction.productName}</TableCell>
                      <TableCell>
                        <StatusBadge status={transaction.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(transaction.createdAt)}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{formatCurrency(transaction.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
