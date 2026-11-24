"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { analyticsRangeChanged } from "@/features/analytics/analytics-slice";
import { loadPersistedState, savePersistedState } from "@/features/settings/persistence";
import { settingsHydrated } from "@/features/settings/settings-slice";
import { uiHydrated } from "@/features/ui/ui-slice";
import { makeStore } from "./index";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  useEffect(() => {
    // Hydrate after mount so server and first client render match.
    const persisted = loadPersistedState();
    if (persisted) {
      store.dispatch(settingsHydrated(persisted.settings));
      store.dispatch(uiHydrated(persisted.ui));
      store.dispatch(analyticsRangeChanged(persisted.settings.app.defaultRange));
    }

    let lastSettings = store.getState().settings;
    let lastCollapsed = store.getState().ui.sidebarCollapsed;

    return store.subscribe(() => {
      const { settings, ui } = store.getState();
      if (settings === lastSettings && ui.sidebarCollapsed === lastCollapsed) return;
      lastSettings = settings;
      lastCollapsed = ui.sidebarCollapsed;
      savePersistedState(settings, ui.sidebarCollapsed);
    });
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
