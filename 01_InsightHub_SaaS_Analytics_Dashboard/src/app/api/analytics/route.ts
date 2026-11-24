import { NextResponse } from "next/server";
import {
  computeCountryBreakdown,
  computeOverviewKpis,
  computePlanBreakdown,
} from "@/features/analytics/compute";
import { simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { getDatabase } from "@/lib/mock-data";
import type { AnalyticsResponse } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return withErrorHandling(async () => {
    await simulateLatency();
    const db = getDatabase();
    const body: AnalyticsResponse = {
      snapshotDate: db.snapshotDate,
      kpis: computeOverviewKpis(db.monthly, db.subscriptions),
      monthly: db.monthly,
      planBreakdown: computePlanBreakdown(db.customers),
      countryBreakdown: computeCountryBreakdown(db.customers),
    };
    return NextResponse.json(body);
  });
}
