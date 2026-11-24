"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Boxes, DollarSign, Package, Trophy } from "lucide-react";
import {
  CHART_COLORS,
  axisProps,
  tooltipContentStyle,
  tooltipCursor,
  tooltipLabelStyle,
} from "@/components/charts/chart-theme";
import { ChartCard, ChartSkeleton } from "@/components/shared/chart-card";
import { TableRowsSkeleton } from "@/components/shared/data-table-parts";
import { MetricCard, MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiQuery } from "@/hooks/use-api-query";
import { useNumberFormat } from "@/hooks/use-number-format";
import { productsService } from "@/services/catalog.service";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/types";
import { formatCurrency, formatPercent } from "@/utils/format";

type CategoryFilter = ProductCategory | "all";
const COLUMN_COUNT = 7;

function isCategoryFilter(value: string): value is CategoryFilter {
  return value === "all" || (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export function ProductsView() {
  const { data, error, isLoading, refetch } = useApiQuery(productsService.list());
  const [category, setCategory] = useState<CategoryFilter>("all");
  const format = useNumberFormat();

  const products = useMemo(
    () => (data ? data.items.filter((product) => category === "all" || product.category === category) : []),
    [data, category],
  );
  const chartData = useMemo(
    () => products.filter((product) => product.revenue > 0).slice(0, 8).map((product) => ({ name: product.name, revenue: product.revenue })),
    [products],
  );
  const topProduct = data?.items[0];

  return (
    <>
      <PageHeader title="Products" description="Revenue and sales volume for every item in the catalog." />

      {error ? (
        <Card>
          <ErrorState message={error.message} onRetry={refetch} />
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <MetricGrid>
            {isLoading || !data ? (
              Array.from({ length: 4 }, (_, index) => <MetricCardSkeleton key={index} />)
            ) : (
              <>
                <MetricCard label="Product revenue" value={format.currency(data.totals.revenue)} icon={DollarSign} hint="All completed sales" />
                <MetricCard label="Units sold" value={format.number(data.totals.unitsSold)} icon={Boxes} hint="Including subscription renewals" />
                <MetricCard
                  label="Top product"
                  value={topProduct?.name ?? "—"}
                  icon={Trophy}
                  hint={topProduct ? `${formatPercent(topProduct.revenueShare)} of revenue` : undefined}
                />
                <MetricCard
                  label="Catalog"
                  value={`${data.items.filter((product) => product.status === "active").length} active`}
                  icon={Package}
                  hint={`${data.items.filter((product) => product.status === "draft").length} in draft`}
                />
              </>
            )}
          </MetricGrid>

          <Tabs value={category} onValueChange={(value) => isCategoryFilter(value) && setCategory(value)}>
            <TabsList aria-label="Filter by category">
              <TabsTrigger value="all">All</TabsTrigger>
              {PRODUCT_CATEGORIES.map((item) => (
                <TabsTrigger key={item} value={item}>
                  {item === "Subscription" ? "Subscriptions" : `${item}s`}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="grid gap-6 xl:grid-cols-5">
            <ChartCard className="xl:col-span-2" title="Revenue by product" description="Top sellers in the selected category">
              {isLoading || !data ? (
                <ChartSkeleton height={320} />
              ) : chartData.length === 0 ? (
                <EmptyState title="No revenue yet" description="Products in this category have no completed sales." />
              ) : (
                <div className="h-[320px]" role="img" aria-label="Horizontal bar chart of revenue by product">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
                      <XAxis type="number" {...axisProps} tickFormatter={(value: number) => formatCurrency(value, { compact: true })} />
                      <YAxis type="category" dataKey="name" {...axisProps} width={130} tick={{ fontSize: 12 }} />
                      <Tooltip
                        cursor={tooltipCursor}
                        contentStyle={tooltipContentStyle}
                        labelStyle={tooltipLabelStyle}
                        formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                      />
                      <Bar dataKey="revenue" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} maxBarSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <Card className="gap-0 pb-0 xl:col-span-3">
              <CardHeader className="pb-4">
                <CardTitle>Catalog</CardTitle>
                <CardDescription>Sorted by revenue</CardDescription>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Product</TableHead>
                    <TableHead className="hidden md:table-cell">Category</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Units</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="hidden sm:table-cell">Share</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading || !data ? (
                    <TableRowsSkeleton rows={8} columns={COLUMN_COUNT} />
                  ) : products.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={COLUMN_COUNT}>
                        <EmptyState title="No products in this category" />
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{product.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {product.activeSubscribers !== null
                                ? `${product.activeSubscribers} paying subscribers`
                                : product.description}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Badge variant="outline">{product.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(product.price)}
                          <span className="text-xs text-muted-foreground">{product.billing === "recurring" ? "/mo" : ""}</span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{product.unitsSold.toLocaleString("en-US")}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{formatCurrency(product.revenue)}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(product.revenueShare, 100)}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground tabular-nums">{formatPercent(product.revenueShare)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={product.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
