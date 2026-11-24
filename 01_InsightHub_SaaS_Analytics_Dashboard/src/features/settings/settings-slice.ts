import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  AppPreferences,
  NotificationKey,
  ProfileFormValues,
  SettingsState,
} from "./schema";

export const DEFAULT_SETTINGS: SettingsState = {
  profile: {
    fullName: "Alex Morgan",
    email: "alex.morgan@insighthub.demo",
    jobTitle: "Head of Growth",
    company: "InsightHub Demo Co.",
    timezone: "UTC",
    bio: "",
  },
  notifications: {
    weeklySummary: true,
    paymentFailures: true,
    newCustomers: false,
    churnAlerts: true,
    productUpdates: false,
  },
  app: {
    defaultRange: 12,
    compactNumbers: false,
    tableDensity: "comfortable",
  },
};

const settingsSlice = createSlice({
  name: "settings",
  initialState: DEFAULT_SETTINGS,
  reducers: {
    profileUpdated(state, action: PayloadAction<ProfileFormValues>) {
      state.profile = action.payload;
    },
    notificationToggled(state, action: PayloadAction<{ key: NotificationKey; enabled: boolean }>) {
      state.notifications[action.payload.key] = action.payload.enabled;
    },
    appPreferencesUpdated(state, action: PayloadAction<Partial<AppPreferences>>) {
      state.app = { ...state.app, ...action.payload };
    },
    settingsHydrated(_state, action: PayloadAction<SettingsState>) {
      return action.payload;
    },
    settingsReset() {
      return DEFAULT_SETTINGS;
    },
  },
});

export const {
  profileUpdated,
  notificationToggled,
  appPreferencesUpdated,
  settingsHydrated,
  settingsReset,
} = settingsSlice.actions;

export const settingsReducer = settingsSlice.reducer;
