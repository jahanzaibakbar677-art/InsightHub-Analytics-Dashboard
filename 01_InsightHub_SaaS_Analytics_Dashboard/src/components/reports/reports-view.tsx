"use client";

import { useMemo, useState } from "react";
import { ChartLine, Receipt, Users } from "lucide-react";
import { DateRangeFilter, type DateRangeValue } from "@/components/shared/date-range-filter";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { customerStatusFilterSchema, planFilterSchema, type CustomerStatusFilter, type PlanFilter } from "@/features/customers/schema";
import { CUSTOMER_REPORT_COLUMNS, REVENUE_REPORT_COLUMNS, SALES_REPORT_COLUMNS } from "@/features/reports/columns";
import { SALES_DATE_PRESETS } from "@/features/sales/date-presets";
import { presetRange } from "@/features/sales/sales-slice";
import { transactionStatusFilterSchema, type TransactionStatusFilter } from "@/features/sales/schema";
import { useApiQuery } from "@/hooks/use-api-query";
import { useCsvExport } from "@/hooks/use-csv-export";
import { ANALYTICS_RANGES, DATA_SNAPSHOT_DATE, type AnalyticsRange } from "@/lib/constants";
import { analyticsService } from "@/services/analytics.service";
import { apiGet } from "@/services/api-client";
import { customersService } from "@/services/customers.service";
import { salesService } from "@/services/sales.service";
import { CUSTOMER_STATUSES, PLAN_TIERS, TRANSACTION_STATUSES, type AnalyticsResponse } from "@/types";
import { formatCurrency, formatDate, formatNumber, humanize } from "@/utils/format";
import { sum } from "@/utils/math";
import { ReportCard } from "./report-card";

function PreviewSkeleton() {
  return (
    <div className="flex flex-col gap-2 p-3" aria-busy="true">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-5 w-full" />
      ))}
    </div>
  );
}

function RevenueReport() {
  const [months, setMonths] = useState<AnalyticsRange>(12);
  const { data, error, refetch } = useApiQuery(analyticsService.overview());
  const { exportCsv, isExporting } = useCsvExport();
  const rows = useMemo(() => data?.monthly.slice(-months) ?? [], [data, months]);

  return (
    <ReportCard
      title="Revenue report"
      description="Monthly revenue by category, MRR, orders and customer movement."
      icon={ChartLine}
      filters={
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="revenue-period">Period</Label>
          <NativeSelect
            id="revenue-period"
            className="w-44"
            value={months}
            onChange={(event) => {
              const next = ANALYTICS_RANGES.find((option) => option === Number(event.target.value));
              if (next) setMonths(next);
            }}
          >
            {ANALYTICS_RANGES.map((option) => (
              <option key={option} value={option}>
                Last {option} months
              </option>
            ))}
          </NativeSelect>
        </div>
      }
      stats={
        data
          ? [
              { label: "Months", value: String(rows.length) },
              { label: "Revenue", value: formatCurrency(sum(rows, (row) => row.revenue), { compact: true }) },
              { label: "Orders", value: formatNumber(sum(rows, (row) => row.orders)) },
            ]
          : null
      }
      preview={
        error ? (
          <ErrorState message={error.message} onRetry={refetch} className="py-6" />
        ) : !data ? (
          <PreviewSkeleton />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Month</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">MRR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(-4).reverse().map((row) => (
                <TableRow key={row.key}>
                  <TableCell>{row.label}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(row.revenue)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(row.mrr)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )
      }
      exportDisabled={!data}
      isExporting={isExporting}
      onExport={() =>
        exportCsv({
          label: "Revenue report",
          filename: `insighthub-revenue-last-${months}-months.csv`,
          columns: REVENUE_REPORT_COLUMNS,
          load: async () => (await apiGet<AnalyticsResponse>("/api/analytics")).monthly.slice(-months),
        })
      }
    />
  );
}

function SalesReport() {
  const [range, setRange] = useState<DateRangeValue>(presetRange(90));
  const [status, setStatus] = useState<TransactionStatusFilter>("all");
  const { data, error, refetch } = useApiQuery(salesService.list({ ...range, status, pageSize: 4 }));
  const { exportCsv, isExporting } = useCsvExport();

  return (
    <ReportCard
      title="Sales report"
      description="Every transaction in a date range, with product, amount and payment status."
      icon={Receipt}
      filters={
        <>
          <DateRangeFilter
            value={range}
            onChange={setRange}
            presets={SALES_DATE_PRESETS.filter((preset) => preset.label !== "7D")}
            max={DATA_SNAPSHOT_DATE.slice(0, 10)}
          />
          <NativeSelect
            className="w-40"
            aria-label="Transaction status"
            value={status}
            onChange={(event) => {
              const parsed = transactionStatusFilterSchema.safeParse(event.target.value);
              if (parsed.success) setStatus(parsed.data);
            }}
          >
            <option value="all">All statuses</option>
            {TRANSACTION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {humanize(item)}
              </option>
            ))}
          </NativeSelect>
        </>
      }
      stats={
        data
          ? [
              { label: "Rows", value: formatNumber(data.total) },
              { label: "Completed revenue", value: formatCurrency(data.summary.completedRevenue, { compact: true }) },
              { label: "Refunded", value: formatCurrency(data.summary.refundedAmount, { compact: true }) },
            ]
          : null
      }
      preview={
        error ? (
          <ErrorState message={error.message} onRetry={refetch} className="py-6" />
        ) : !data ? (
          <PreviewSkeleton />
        ) : data.items.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">No transactions in this range.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <span className="flex flex-col">
                      <span className="font-mono text-xs">{transaction.orderNumber}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(transaction.createdAt)}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={transaction.status} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(transaction.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )
      }
      exportDisabled={!data || data.total === 0}
      isExporting={isExporting}
      onExport={() =>
        exportCsv({
          label: "Sales report",
          filename: `insighthub-sales-report-${range.from || "start"}-to-${range.to || "latest"}.csv`,
          columns: SALES_REPORT_COLUMNS,
          load: () => salesService.fetchAll({ ...range, status }),
        })
      }
    />
  );
}

function CustomerReport() {
  const [status, setStatus] = useState<CustomerStatusFilter>("all");
  const [plan, setPlan] = useState<PlanFilter>("all");
  const { data, error, refetch } = useApiQuery(
    customersService.list({ status, plan, sort: "lifetimeValue", order: "desc", pageSize: 4 }),
  );
  const { exportCsv, isExporting } = useCsvExport();

  return (
    <ReportCard
      title="Customer report"
      description="Customer accounts with plan, status, MRR and lifetime value."
      icon={Users}
      filters={
        <>
          <NativeSelect
            className="w-40"
            aria-label="Customer status"
            value={status}
            onChange={(event) => {
              const parsed = customerStatusFilterSchema.safeParse(event.target.value);
              if (parsed.success) setStatus(parsed.data);
            }}
          >
            <option value="all">All statuses</option>
            {CUSTOMER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {humanize(item)}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect
            className="w-40"
            aria-label="Plan"
            value={plan}
            onChange={(event) => {
              const parsed = planFilterSchema.safeParse(event.target.value);
              if (parsed.success) setPlan(parsed.data);
            }}
          >
            <option value="all">All plans</option>
            {PLAN_TIERS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </NativeSelect>
        </>
      }
      stats={
        data
          ? [
              { label: "Rows", value: formatNumber(data.total) },
              { label: "Status", value: status === "all" ? "All" : humanize(status) },
              { label: "Plan", value: plan === "all" ? "All" : plan },
            ]
          : null
      }
      preview={
        error ? (
          <ErrorState message={error.message} onRetry={refetch} className="py-6" />
        ) : !data ? (
          <PreviewSkeleton />
        ) : data.items.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">No customers match these filters.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Top customers by LTV</TableHead>
                <TableHead className="text-right">LTV</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <span className="flex flex-col">
                      <span className="font-medium">{customer.name}</span>
                      <span className="text-xs text-muted-foreground">{customer.company}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatCurrency(customer.lifetimeValue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )
      }
      exportDisabled={!data || data.total === 0}
      isExporting={isExporting}
      onExport={() =>
        exportCsv({
          label: "Customer report",
          filename: `insighthub-customers-${status}-${plan.toLowerCase()}.csv`,
          columns: CUSTOMER_REPORT_COLUMNS,
          load: () => customersService.fetchAll({ status, plan, sort: "lifetimeValue", order: "desc" }),
        })
      }
    />
  );
}

export function ReportsView() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Preview a report, adjust its filters and download it as CSV. Exports contain the full filtered dataset."
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <RevenueReport />
        <SalesReport />
        <CustomerReport />
      </div>
    </>
  );
}
