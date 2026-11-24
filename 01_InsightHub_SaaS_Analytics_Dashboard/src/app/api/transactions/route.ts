import { NextResponse } from "next/server";
import { queryTransactions } from "@/features/sales/query";
import { transactionListParamsSchema } from "@/features/sales/schema";
import { parseSearchParams, simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { getDatabase } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withErrorHandling(async () => {
    const parsed = parseSearchParams(request, transactionListParamsSchema);
    if (!parsed.success) return parsed.response;
    await simulateLatency();
    return NextResponse.json(queryTransactions(getDatabase().transactions, parsed.data));
  });
}
