import { NextResponse } from "next/server";
import { querySubscriptions } from "@/features/subscriptions/query";
import { subscriptionListParamsSchema } from "@/features/subscriptions/schema";
import { parseSearchParams, simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { PLANS, getDatabase } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withErrorHandling(async () => {
    const parsed = parseSearchParams(request, subscriptionListParamsSchema);
    if (!parsed.success) return parsed.response;
    await simulateLatency();
    const db = getDatabase();
    return NextResponse.json(querySubscriptions(db.subscriptions, PLANS, db.snapshotDate, parsed.data));
  });
}
