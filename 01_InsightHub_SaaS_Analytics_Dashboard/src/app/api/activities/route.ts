import { NextResponse } from "next/server";
import { z } from "zod";
import { parseSearchParams, simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { getDatabase } from "@/lib/mock-data";
import type { ActivityListResponse } from "@/types";

export const dynamic = "force-dynamic";

const paramsSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(8),
});

export async function GET(request: Request) {
  return withErrorHandling(async () => {
    const parsed = parseSearchParams(request, paramsSchema);
    if (!parsed.success) return parsed.response;
    await simulateLatency();
    const body: ActivityListResponse = { items: getDatabase().activities.slice(0, parsed.data.limit) };
    return NextResponse.json(body);
  });
}
