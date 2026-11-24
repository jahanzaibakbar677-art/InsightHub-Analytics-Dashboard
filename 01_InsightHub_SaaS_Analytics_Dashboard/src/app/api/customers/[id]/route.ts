import { NextResponse } from "next/server";
import { jsonError, simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { getDatabase } from "@/lib/mock-data";
import type { CustomerDetailResponse } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return withErrorHandling(async () => {
    const { id } = await context.params;
    await simulateLatency();
    const db = getDatabase();
    const customer = db.customers.find((candidate) => candidate.id === id);
    if (!customer) return jsonError(`Customer "${id}" was not found.`, 404);

    const body: CustomerDetailResponse = {
      customer,
      subscription: db.subscriptions.find((subscription) => subscription.customerId === id) ?? null,
      transactions: db.transactions.filter((transaction) => transaction.customerId === id),
    };
    return NextResponse.json(body);
  });
}
