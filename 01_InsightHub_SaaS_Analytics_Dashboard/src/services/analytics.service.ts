import type { ActivityListResponse, AnalyticsResponse } from "@/types";
import { createQuery } from "./api-client";

export const analyticsService = {
  overview: () => createQuery<AnalyticsResponse>("/api/analytics"),
  activities: (limit = 8) => createQuery<ActivityListResponse>("/api/activities", { limit }),
};
