import { presetRange } from "./sales-slice";

export interface DatePreset {
  label: string;
  range: { from: string; to: string };
}

/** Quick date ranges, all anchored to the data snapshot date. */
export const SALES_DATE_PRESETS: DatePreset[] = [
  { label: "7D", range: presetRange(7) },
  { label: "30D", range: presetRange(30) },
  { label: "90D", range: presetRange(90) },
  { label: "1Y", range: presetRange(365) },
  { label: "All", range: presetRange(null) },
];
