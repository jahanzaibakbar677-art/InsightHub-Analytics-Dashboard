import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { DATA_SNAPSHOT_DATE } from "@/lib/constants";
import type { SortOrder } from "@/types";
import { DAY_MS, toDateInputValue } from "@/utils/date";
import type { TransactionSortKey, TransactionStatusFilter } from "./schema";

export interface SalesState {
  search: string;
  status: TransactionStatusFilter;
  /** `YYYY-MM-DD` or empty for an open bound. */
  from: string;
  to: string;
  sort: TransactionSortKey;
  order: SortOrder;
  page: number;
  pageSize: number;
}

const snapshotTs = Date.parse(DATA_SNAPSHOT_DATE);

/** Build a "last N days" range ending on the data snapshot. `null` = all time. */
export function presetRange(days: number | null): { from: string; to: string } {
  if (days === null) return { from: "", to: "" };
  return {
    from: toDateInputValue(snapshotTs - (days - 1) * DAY_MS),
    to: toDateInputValue(snapshotTs),
  };
}

const initialState: SalesState = {
  search: "",
  status: "all",
  ...presetRange(30),
  sort: "createdAt",
  order: "desc",
  page: 1,
  pageSize: 10,
};

const salesSlice = createSlice({
  name: "sales",
  initialState,
  reducers: {
    salesSearchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    salesStatusFilterChanged(state, action: PayloadAction<TransactionStatusFilter>) {
      state.status = action.payload;
      state.page = 1;
    },
    salesDateRangeChanged(state, action: PayloadAction<{ from: string; to: string }>) {
      state.from = action.payload.from;
      state.to = action.payload.to;
      state.page = 1;
    },
    salesSortChanged(state, action: PayloadAction<TransactionSortKey>) {
      if (state.sort === action.payload) state.order = state.order === "asc" ? "desc" : "asc";
      else {
        state.sort = action.payload;
        state.order = "desc";
      }
      state.page = 1;
    },
    salesPageChanged(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    salesPageSizeChanged(state, action: PayloadAction<number>) {
      state.pageSize = action.payload;
      state.page = 1;
    },
    salesFiltersReset() {
      return initialState;
    },
  },
});

export const {
  salesSearchChanged,
  salesStatusFilterChanged,
  salesDateRangeChanged,
  salesSortChanged,
  salesPageChanged,
  salesPageSizeChanged,
  salesFiltersReset,
} = salesSlice.actions;

export const salesReducer = salesSlice.reducer;
