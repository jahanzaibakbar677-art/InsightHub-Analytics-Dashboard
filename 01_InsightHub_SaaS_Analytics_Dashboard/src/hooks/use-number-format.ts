"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/store/hooks";
import { formatCurrency, formatNumber } from "@/utils/format";

/** Number formatters that respect the "compact numbers" application preference. */
export function useNumberFormat() {
  const compact = useAppSelector((state) => state.settings.app.compactNumbers);

  return useMemo(
    () => ({
      compact,
      currency: (value: number) => formatCurrency(value, { compact }),
      number: (value: number) => formatNumber(value, compact),
    }),
    [compact],
  );
}
