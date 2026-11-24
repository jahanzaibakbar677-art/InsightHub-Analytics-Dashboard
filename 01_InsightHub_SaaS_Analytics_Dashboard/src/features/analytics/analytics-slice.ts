import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AnalyticsRange } from "@/lib/constants";

export type ComparisonMode = "monthly" | "yearly";

export interface AnalyticsState {
  range: AnalyticsRange;
  comparison: ComparisonMode;
}

const initialState: AnalyticsState = {
  range: 12,
  comparison: "monthly",
};

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    analyticsRangeChanged(state, action: PayloadAction<AnalyticsRange>) {
      state.range = action.payload;
    },
    comparisonModeChanged(state, action: PayloadAction<ComparisonMode>) {
      state.comparison = action.payload;
    },
  },
});

export const { analyticsRangeChanged, comparisonModeChanged } = analyticsSlice.actions;
export const analyticsReducer = analyticsSlice.reducer;
