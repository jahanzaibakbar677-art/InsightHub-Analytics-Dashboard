import { NextResponse } from "next/server";
import { queryCustomers } from "@/features/customers/query";
import { customerListParamsSchema } from "@/features/customers/schema";
import { parseSearchParams, simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { getDatabase } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withErrorHandling(async () => {
    const parsed = parseSearchParams(request, customerListParamsSchema);
    if (!parsed.success) return parsed.response;
    await simulateLatency();
    return NextResponse.json(queryCustomers(getDatabase().customers, parsed.data));
  });
}
