"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DatePreset } from "@/features/sales/date-presets";
import { dateRangeSchema } from "@/features/shared/schemas";
import { cn } from "@/lib/utils";

export interface DateRangeValue {
  from: string;
  to: string;
}

export type DateRangePreset = DatePreset;

interface DateRangeFilterProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  presets?: DatePreset[];
  min?: string;
  max?: string;
  className?: string;
}

/**
 * Two native date inputs plus quick presets. The range is validated with Zod
 * and only committed when valid, so an inverted range can never reach the API.
 */
export function DateRangeFilter({ value, onChange, presets = [], min, max, className }: DateRangeFilterProps) {
  const id = useId();
  const [draft, setDraft] = useState<DateRangeValue>(value);
  const [error, setError] = useState<string | null>(null);

  // Sync with external changes (presets, resets). Depend on primitives, not the object identity.
  useEffect(() => {
    setDraft({ from: value.from, to: value.to });
    setError(null);
  }, [value.from, value.to]);

  const commit = (next: DateRangeValue) => {
    setDraft(next);
    const parsed = dateRangeSchema.safeParse({ from: next.from || undefined, to: next.to || undefined });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid date range");
      return;
    }
    setError(null);
    onChange(next);
  };

  const activePreset = presets.find((preset) => preset.range.from === value.from && preset.range.to === value.to);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-[3px]" role="group" aria-label="Date range presets">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                size="sm"
                variant="ghost"
                aria-pressed={activePreset?.label === preset.label}
                onClick={() => commit(preset.range)}
                className={cn(
                  "h-7 rounded-md px-2.5 text-xs text-muted-foreground hover:bg-card",
                  activePreset?.label === preset.label && "bg-card text-foreground shadow-sm",
                )}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor={`${id}-from`} className="sr-only">
            Start date
          </label>
          <Input
            id={`${id}-from`}
            type="date"
            className="h-9 w-[150px]"
            value={draft.from}
            min={min}
            max={max}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => commit({ ...draft, from: event.target.value })}
          />
          <span className="text-sm text-muted-foreground" aria-hidden="true">
            to
          </span>
          <label htmlFor={`${id}-to`} className="sr-only">
            End date
          </label>
          <Input
            id={`${id}-to`}
            type="date"
            className="h-9 w-[150px]"
            value={draft.to}
            min={min}
            max={max}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => commit({ ...draft, to: event.target.value })}
          />
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
