import { NextResponse } from "next/server";
import type { z } from "zod";
import type { ApiErrorBody } from "@/types";

export function jsonError(message: string, status: number, issues?: string[]): NextResponse<ApiErrorBody> {
  return NextResponse.json({ error: { message, issues } }, { status });
}

type ParseResult<T> = { success: true; data: T } | { success: false; response: NextResponse<ApiErrorBody> };

/** Validate URL search params with a Zod schema; produces a 400 response on failure. */
export function parseSearchParams<TSchema extends z.ZodTypeAny>(
  request: Request,
  schema: TSchema,
): ParseResult<z.output<TSchema>> {
  const raw = Object.fromEntries(new URL(request.url).searchParams.entries());
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join(".") || "query"}: ${issue.message}`,
    );
    return { success: false, response: jsonError("Invalid query parameters", 400, issues) };
  }
  return { success: true, data: result.data as z.output<TSchema> };
}

/**
 * Small artificial delay so loading states are visible in the demo,
 * mirroring the latency of a real network API.
 */
export function simulateLatency(ms = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Wrap a handler so unexpected exceptions become a JSON 500 instead of an HTML error page. */
export async function withErrorHandling(handler: () => Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (error) {
    console.error("[api] unexpected error", error);
    return jsonError("Something went wrong while loading data.", 500);
  }
}
