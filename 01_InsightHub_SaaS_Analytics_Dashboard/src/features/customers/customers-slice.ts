import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SortOrder } from "@/types";
import type { CustomerSortKey, CustomerStatusFilter, PlanFilter } from "./schema";

export interface CustomersState {
  search: string;
  status: CustomerStatusFilter;
  plan: PlanFilter;
  sort: CustomerSortKey;
  order: SortOrder;
  page: number;
  pageSize: number;
}

const initialState: CustomersState = {
  search: "",
  status: "all",
  plan: "all",
  sort: "joinedAt",
  order: "desc",
  page: 1,
  pageSize: 10,
};

const customersSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {
    customerSearchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    customerStatusFilterChanged(state, action: PayloadAction<CustomerStatusFilter>) {
      state.status = action.payload;
      state.page = 1;
    },
    customerPlanFilterChanged(state, action: PayloadAction<PlanFilter>) {
      state.plan = action.payload;
      state.page = 1;
    },
    /** Clicking the active column flips the direction; a new column starts descending (ascending for names). */
    customerSortChanged(state, action: PayloadAction<CustomerSortKey>) {
      if (state.sort === action.payload) {
        state.order = state.order === "asc" ? "desc" : "asc";
      } else {
        state.sort = action.payload;
        state.order = action.payload === "name" ? "asc" : "desc";
      }
      state.page = 1;
    },
    customerPageChanged(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    customerPageSizeChanged(state, action: PayloadAction<number>) {
      state.pageSize = action.payload;
      state.page = 1;
    },
    customerFiltersReset() {
      return initialState;
    },
  },
});

export const {
  customerSearchChanged,
  customerStatusFilterChanged,
  customerPlanFilterChanged,
  customerSortChanged,
  customerPageChanged,
  customerPageSizeChanged,
  customerFiltersReset,
} = customersSlice.actions;

export const customersReducer = customersSlice.reducer;
