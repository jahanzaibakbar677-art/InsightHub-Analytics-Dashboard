import { z } from "zod";
import { STORAGE_KEY } from "@/lib/constants";
import { settingsStateSchema, type SettingsState } from "./schema";

const persistedStateSchema = z.object({
  version: z.literal(1),
  settings: settingsStateSchema,
  ui: z.object({ sidebarCollapsed: z.boolean() }),
});

export type PersistedState = z.infer<typeof persistedStateSchema>;

/**
 * Read preferences from localStorage. Invalid or outdated data is discarded
 * rather than trusted, so a corrupted value can never break the app.
 */
export function loadPersistedState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = persistedStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function savePersistedState(settings: SettingsState, sidebarCollapsed: boolean): boolean {
  try {
    const payload: PersistedState = { version: 1, settings, ui: { sidebarCollapsed } };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // Storage can be unavailable (private mode, quota). Preferences then last for the session only.
    return false;
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
