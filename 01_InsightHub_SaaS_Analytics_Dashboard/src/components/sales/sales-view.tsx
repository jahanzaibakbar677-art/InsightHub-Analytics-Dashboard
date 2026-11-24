"use client";

import { useState } from "react";
import { CircleX, DollarSign, Download, Receipt, RotateCcw, SearchX, ShoppingBag } from "lucide-react";
import { CustomerAvatar } from "@/components/shared/customer-avatar";
import { Pagination, SortableHeader, TableRowsSkeleton } from "@/components/shared/data-table-parts";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { MetricCard, MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SALES_REPORT_COLUMNS } from "@/features/reports/columns";
import { SALES_DATE_PRESETS } from "@/features/sales/date-presets";
import {
  salesDateRangeChanged,
  salesFiltersReset,
  salesPageChanged,
  salesPageSizeChanged,
  salesSearchChanged,
  salesSortChanged,
  salesStatusFilterChanged,
} from "@/features/sales/sales-slice";
import { transactionStatusFilterSchema } from "@/features/sales/schema";
import { useApiQuery } from "@/hooks/use-api-query";
import { useCsvExport } from "@/hooks/use-csv-export";
import { useNumberFormat } from "@/hooks/use-number-format";
import { DATA_SNAPSHOT_DATE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { salesService } from "@/services/sales.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { TRANSACTION_STATUSES, type Transaction } from "@/types";
import { formatCurrency, formatDate, humanize } from "@/utils/format";
import { OrderDetailsDialog } from "./order-details-dialog";

const COLUMN_COUNT = 7;


const DATA_MIN_DATE = "2024-11-01";
const DATA_MAX_DATE = DATA_SNAPSHOT_DATE.slice(0, 10);

export function SalesView() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.sales);
  const { data, error, isLoading, isFetching, refetch } = useApiQuery(salesService.list(filters));
  const { exportCsv, isExporting } = useCsvExport();
  const format = useNumberFormat();
  const [selected, setSelected] = useState<Transaction | null>(null);

  const handleExport = () =>
    exportCsv({
      label: "Sales transactions",
      filename: `insighthub-sales-${filters.from || "start"}-to-${filters.to || "latest"}.csv`,
      columns: SALES_REPORT_COLUMNS,
      load: () =>
        salesService.fetchAll({
          search: filters.search,
          status: filters.status,
          from: filters.from,
          to: filters.to,
          sort: filters.sort,
          order: filters.order,
        }),
    });

  const sortProps = (key: "createdAt" | "amount") => ({
    active: filters.sort === key,
    order: filters.order,
    onSort: () => dispatch(salesSortChanged(key)),
  });

  return (
    <>
      <PageHeader
        title="Sales"
        description="Every order and payment, filterable by status and date range."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={isExporting}>
            <Download />
            {isExporting ? "Exporting…" : "Export CSV"}
          </Button>
        }
      />

      <MetricGrid className="mb-6">
        {isLoading || !data ? (
          Array.from({ length: 4 }, (_, index) => <MetricCardSkeleton key={index} />)
        ) : (
          <>
            <MetricCard label="Completed revenue" value={format.currency(data.summary.completedRevenue)} icon={DollarSign} hint="For the current filters" />
            <MetricCard label="Orders" value={format.number(data.summary.orderCount)} icon={ShoppingBag} hint="Excludes failed payments" />
            <MetricCard
              label="Avg. order value"
              value={formatCurrency(data.summary.averageOrderValue, { cents: true })}
              icon={Receipt}
              hint="Completed orders only"
            />
            <MetricCard
              label="Refunds & failures"
              value={format.currency(data.summary.refundedAmount)}
              icon={data.summary.failedCount > 0 ? CircleX : RotateCcw}
              hint={`refunded · ${data.summary.failedCount} failed payments`}
            />
          </>
        )}
      </MetricGrid>

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 border-b p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchInput
              className="lg:max-w-xs lg:flex-1"
              label="Search transactions"
              placeholder="Order #, customer or product…"
              value={filters.search}
              onChange={(value) => dispatch(salesSearchChanged(value))}
            />
            <NativeSelect
              className="w-full sm:w-44"
              aria-label="Filter by transaction status"
              value={filters.status}
              onChange={(event) => {
                const parsed = transactionStatusFilterSchema.safeParse(event.target.value);
                if (parsed.success) dispatch(salesStatusFilterChanged(parsed.data));
              }}
            >
              <option value="all">All statuses</option>
              {TRANSACTION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {humanize(status)}
                </option>
              ))}
            </NativeSelect>
            <Button variant="ghost" className="lg:ml-auto" onClick={() => dispatch(salesFiltersReset())}>
              Reset filters
            </Button>
          </div>
          <DateRangeFilter
            value={{ from: filters.from, to: filters.to }}
            onChange={(range) => dispatch(salesDateRangeChanged(range))}
            presets={SALES_DATE_PRESETS}
            min={DATA_MIN_DATE}
            max={DATA_MAX_DATE}
          />
        </div>

        {error ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : (
          <>
            <Table className={cn("transition-opacity", isFetching && data && "opacity-60")} aria-busy={isFetching}>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="hidden lg:table-cell">Product</TableHead>
                  <TableHead>Status</TableHead>
                  <SortableHeader label="Date" {...sortProps("createdAt")} />
                  <SortableHeader label="Amount" align="right" {...sortProps("amount")} />
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || !data ? (
                  <TableRowsSkeleton rows={filters.pageSize} columns={COLUMN_COUNT} />
                ) : data.items.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={COLUMN_COUNT}>
                      <EmptyState
                        icon={SearchX}
                        title="No transactions found"
                        description="No orders match this search, status and date range."
                        action={
                          <Button variant="outline" size="sm" onClick={() => dispatch(salesFiltersReset())}>
                            Reset filters
                          </Button>
                        }
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono text-xs">{transaction.orderNumber}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-3">
                          <CustomerAvatar name={transaction.customerName} seed={transaction.customerId} />
                          <span className="flex flex-col">
                            <span className="font-medium">{transaction.customerName}</span>
                            <span className="text-xs text-muted-foreground lg:hidden">{transaction.productName}</span>
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">{transaction.productName}</TableCell>
                      <TableCell>
                        <StatusBadge status={transaction.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(transaction.createdAt)}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{formatCurrency(transaction.amount)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelected(transaction)}
                          aria-label={`View details for order ${transaction.orderNumber}`}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            {data && (
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                pageSize={data.pageSize}
                itemLabel="transactions"
                onPageChange={(page) => dispatch(salesPageChanged(page))}
                onPageSizeChange={(size) => dispatch(salesPageSizeChanged(size))}
              />
            )}
          </>
        )}
      </Card>

      <OrderDetailsDialog transaction={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </>
  );
}
