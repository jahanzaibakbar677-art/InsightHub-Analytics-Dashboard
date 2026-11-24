import { NextResponse } from "next/server";
import { simulateLatency, withErrorHandling } from "@/lib/api/route-helpers";
import { getDatabase } from "@/lib/mock-data";
import type { ProductListResponse } from "@/types";
import { sum } from "@/utils/math";

export const dynamic = "force-dynamic";

export async function GET() {
  return withErrorHandling(async () => {
    await simulateLatency();
    const { products } = getDatabase();
    const body: ProductListResponse = {
      items: [...products].sort((a, b) => b.revenue - a.revenue),
      totals: {
        revenue: sum(products, (product) => product.revenue),
        unitsSold: sum(products, (product) => product.unitsSold),
      },
    };
    return NextResponse.json(body);
  });
}
