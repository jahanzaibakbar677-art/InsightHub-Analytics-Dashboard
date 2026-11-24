"use client";

import { Info } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { NotificationKey } from "@/features/settings/schema";
import { notificationToggled } from "@/features/settings/settings-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { SettingsSection } from "./form-field";

const NOTIFICATION_OPTIONS: { key: NotificationKey; label: string; description: string }[] = [
  { key: "weeklySummary", label: "Weekly performance summary", description: "Revenue, MRR and customer changes every Monday." },
  { key: "paymentFailures", label: "Failed payments", description: "When a customer's charge is declined." },
  { key: "newCustomers", label: "New customers", description: "When someone starts a trial or subscription." },
  { key: "churnAlerts", label: "Churn alerts", description: "When a subscription is cancelled." },
  { key: "productUpdates", label: "Product updates", description: "Occasional news about new InsightHub features." },
];

export function NotificationSettings() {
  const dispatch = useAppDispatch();
  const notifications = useAppSelector((state) => state.settings.notifications);

  return (
    <SettingsSection
      title="Notification preferences"
      description="Choose which events you would like to hear about."
    >
      <div className="mb-4 flex gap-2 rounded-lg bg-info/10 px-3 py-2.5 text-xs text-foreground">
        <Info className="mt-px size-4 shrink-0 text-info" aria-hidden="true" />
        <p>
          Preferences are saved in this browser. Delivering emails requires a backend service, which is not part of this
          frontend demo.
        </p>
      </div>
      <ul className="divide-y rounded-lg border">
        {NOTIFICATION_OPTIONS.map((option) => {
          const id = `notification-${option.key}`;
          return (
            <li key={option.key} className="flex items-center justify-between gap-4 p-4">
              <div>
                <Label htmlFor={id}>{option.label}</Label>
                <p id={`${id}-description`} className="mt-1 text-xs text-muted-foreground">
                  {option.description}
                </p>
              </div>
              <Switch
                id={id}
                aria-describedby={`${id}-description`}
                checked={notifications[option.key]}
                onCheckedChange={(enabled) => {
                  dispatch(notificationToggled({ key: option.key, enabled }));
                  toast.success(`${option.label} ${enabled ? "enabled" : "disabled"}`);
                }}
              />
            </li>
          );
        })}
      </ul>
    </SettingsSection>
  );
}
