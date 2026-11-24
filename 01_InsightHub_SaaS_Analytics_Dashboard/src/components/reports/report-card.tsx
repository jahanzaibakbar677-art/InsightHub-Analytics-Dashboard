"use client";

import type { ReactNode } from "react";
import { Download, LoaderCircle, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface ReportStat {
  label: string;
  value: string;
}

interface ReportCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  filters: ReactNode;
  stats: ReportStat[] | null;
  preview: ReactNode;
  onExport: () => void;
  isExporting: boolean;
  exportDisabled?: boolean;
}

export function ReportCard({
  title,
  description,
  icon: Icon,
  filters,
  stats,
  preview,
  onExport,
  isExporting,
  exportDisabled = false,
}: ReportCardProps) {
  return (
    <Card>
      <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
        <span className="row-span-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-3">{filters}</div>
        <dl className="grid grid-cols-3 gap-3 rounded-lg bg-muted/60 p-3">
          {stats
            ? stats.map((stat) => (
                <div key={stat.label} className="min-w-0">
                  <dt className="truncate text-xs text-muted-foreground">{stat.label}</dt>
                  <dd className="truncate text-sm font-semibold tabular-nums">{stat.value}</dd>
                </div>
              ))
            : Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
        </dl>
        <div className="overflow-hidden rounded-lg border">{preview}</div>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <p className="text-xs text-muted-foreground">CSV · UTF-8 · opens in Excel, Numbers and Google Sheets</p>
        <Button onClick={onExport} disabled={isExporting || exportDisabled}>
          {isExporting ? <LoaderCircle className="animate-spin" /> : <Download />}
          {isExporting ? "Exporting…" : "Export CSV"}
        </Button>
      </CardFooter>
    </Card>
  );
}
