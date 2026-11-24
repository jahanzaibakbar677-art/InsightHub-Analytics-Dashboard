import { configureStore } from "@reduxjs/toolkit";
import { analyticsReducer } from "@/features/analytics/analytics-slice";
import { customersReducer } from "@/features/customers/customers-slice";
import { salesReducer } from "@/features/sales/sales-slice";
import { settingsReducer } from "@/features/settings/settings-slice";
import { uiReducer } from "@/features/ui/ui-slice";

/** A store factory (not a singleton) so each request/render tree gets its own store in Next.js. */
export function makeStore() {
  return configureStore({
    reducer: {
      ui: uiReducer,
      analytics: analyticsReducer,
      customers: customersReducer,
      sales: salesReducer,
      settings: settingsReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
