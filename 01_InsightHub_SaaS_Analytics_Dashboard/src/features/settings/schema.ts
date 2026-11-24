import { z } from "zod";

export const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Australia/Sydney",
] as const;

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be 60 characters or fewer"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  jobTitle: z.string().trim().max(60, "Job title must be 60 characters or fewer"),
  company: z
    .string()
    .trim()
    .min(2, "Company must be at least 2 characters")
    .max(80, "Company must be 80 characters or fewer"),
  timezone: z.enum(TIMEZONES, { errorMap: () => ({ message: "Choose a supported time zone" }) }),
  bio: z.string().trim().max(160, "Bio must be 160 characters or fewer"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const notificationPreferencesSchema = z.object({
  weeklySummary: z.boolean(),
  paymentFailures: z.boolean(),
  newCustomers: z.boolean(),
  churnAlerts: z.boolean(),
  productUpdates: z.boolean(),
});

export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
export type NotificationKey = keyof NotificationPreferences;

export const appPreferencesSchema = z.object({
  defaultRange: z.union([z.literal(3), z.literal(6), z.literal(12), z.literal(24)]),
  compactNumbers: z.boolean(),
  tableDensity: z.enum(["comfortable", "compact"]),
});

export type AppPreferences = z.infer<typeof appPreferencesSchema>;

export const settingsStateSchema = z.object({
  profile: profileSchema,
  notifications: notificationPreferencesSchema,
  app: appPreferencesSchema,
});

export type SettingsState = z.infer<typeof settingsStateSchema>;
