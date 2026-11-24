import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface UiState {
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
}

const initialState: UiState = {
  sidebarCollapsed: false,
  mobileNavOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    sidebarToggled(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    mobileNavOpenChanged(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload;
    },
    uiHydrated(state, action: PayloadAction<{ sidebarCollapsed: boolean }>) {
      state.sidebarCollapsed = action.payload.sidebarCollapsed;
    },
  },
});

export const { sidebarToggled, mobileNavOpenChanged, uiHydrated } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
