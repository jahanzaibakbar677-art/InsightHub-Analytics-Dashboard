"use client";

import Link from "next/link";
import { Download, SearchX } from "lucide-react";
import { CustomerAvatar } from "@/components/shared/customer-avatar";
import { Pagination, SortableHeader, TableRowsSkeleton } from "@/components/shared/data-table-parts";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  customerFiltersReset,
  customerPageChanged,
  customerPageSizeChanged,
  customerPlanFilterChanged,
  customerSearchChanged,
  customerSortChanged,
  customerStatusFilterChanged,
} from "@/features/customers/customers-slice";
import { customerStatusFilterSchema, planFilterSchema, type CustomerSortKey } from "@/features/customers/schema";
import { CUSTOMER_REPORT_COLUMNS } from "@/features/reports/columns";
import { useApiQuery } from "@/hooks/use-api-query";
import { useCsvExport } from "@/hooks/use-csv-export";
import { cn } from "@/lib/utils";
import { customersService } from "@/services/customers.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { CUSTOMER_STATUSES, PLAN_TIERS } from "@/types";
import { formatCurrency, formatDate, humanize } from "@/utils/format";

const COLUMN_COUNT = 7;

export function CustomersView() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.customers);
  const { data, error, isLoading, isFetching, refetch } = useApiQuery(customersService.list(filters));
  const { exportCsv, isExporting } = useCsvExport();

  const hasActiveFilters = filters.search !== "" || filters.status !== "all" || filters.plan !== "all";
  const sortProps = (key: CustomerSortKey) => ({
    active: filters.sort === key,
    order: filters.order,
    onSort: () => dispatch(customerSortChanged(key)),
  });

  const handleExport = () =>
    exportCsv({
      label: "Customer list",
      filename: "insighthub-customers.csv",
      columns: CUSTOMER_REPORT_COLUMNS,
      load: () =>
        customersService.fetchAll({
          search: filters.search,
          status: filters.status,
          plan: filters.plan,
          sort: filters.sort,
          order: filters.order,
        }),
    });

  return (
    <>
      <PageHeader
        title="Customers"
        description="Search, filter and sort every customer account."
        actions={
          <Button variant="outline" onClick={handleExport} disabled={isExporting}>
            <Download />
            {isExporting ? "Exporting…" : "Export CSV"}
          </Button>
        }
      />

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center">
          <SearchInput
            className="md:max-w-xs md:flex-1"
            label="Search customers"
            placeholder="Search name, email or company…"
            value={filters.search}
            onChange={(value) => dispatch(customerSearchChanged(value))}
          />
          <div className="flex flex-wrap gap-3">
            <NativeSelect
              className="w-40"
              aria-label="Filter by status"
              value={filters.status}
              onChange={(event) => {
                const parsed = customerStatusFilterSchema.safeParse(event.target.value);
                if (parsed.success) dispatch(customerStatusFilterChanged(parsed.data));
              }}
            >
              <option value="all">All statuses</option>
              {CUSTOMER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {humanize(status)}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect
              className="w-40"
              aria-label="Filter by plan"
              value={filters.plan}
              onChange={(event) => {
                const parsed = planFilterSchema.safeParse(event.target.value);
                if (parsed.success) dispatch(customerPlanFilterChanged(parsed.data));
              }}
            >
              <option value="all">All plans</option>
              {PLAN_TIERS.map((plan) => (
                <option key={plan} value={plan}>
                  {plan}
                </option>
              ))}
            </NativeSelect>
            {hasActiveFilters && (
              <Button variant="ghost" onClick={() => dispatch(customerFiltersReset())}>
                Clear filters
              </Button>
            )}
          </div>
        </div>

        {error ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : (
          <>
            <Table className={cn("transition-opacity", isFetching && data && "opacity-60")} aria-busy={isFetching}>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <SortableHeader label="Customer" {...sortProps("name")} />
                  <TableHead className="hidden lg:table-cell">Company</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <SortableHeader label="MRR" align="right" {...sortProps("mrr")} />
                  <SortableHeader label="Lifetime value" align="right" {...sortProps("lifetimeValue")} />
                  <SortableHeader label="Joined" {...sortProps("joinedAt")} />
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
                        title="No customers match these filters"
                        description="Try a different search term or clear the filters."
                        action={
                          <Button variant="outline" size="sm" onClick={() => dispatch(customerFiltersReset())}>
                            Clear filters
                          </Button>
                        }
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <Link
                          href={`/customers/${customer.id}`}
                          className="group flex items-center gap-3 rounded outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                        >
                          <CustomerAvatar name={customer.name} seed={customer.id} />
                          <span className="flex min-w-0 flex-col">
                            <span className="font-medium group-hover:underline">{customer.name}</span>
                            <span className="truncate text-xs text-muted-foreground">{customer.email}</span>
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">{customer.company}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{customer.plan}</Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={customer.status} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(customer.mrr)}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{formatCurrency(customer.lifetimeValue)}</TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(customer.joinedAt)}</TableCell>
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
                itemLabel="customers"
                onPageChange={(page) => dispatch(customerPageChanged(page))}
                onPageSizeChange={(size) => dispatch(customerPageSizeChanged(size))}
              />
            )}
          </>
        )}
      </Card>
    </>
  );
}
