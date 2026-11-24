"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { analyticsRangeChanged } from "@/features/analytics/analytics-slice";
import { clearPersistedState } from "@/features/settings/persistence";
import { DEFAULT_SETTINGS, appPreferencesUpdated, settingsReset } from "@/features/settings/settings-slice";
import { ANALYTICS_RANGES } from "@/lib/constants";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { formatCurrency } from "@/utils/format";
import { SettingsSection } from "./form-field";

export function ApplicationSettings() {
  const dispatch = useAppDispatch();
  const app = useAppSelector((state) => state.settings.app);
  const { setTheme } = useTheme();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const resetEverything = () => {
    clearPersistedState();
    dispatch(settingsReset());
    dispatch(analyticsRangeChanged(DEFAULT_SETTINGS.app.defaultRange));
    setTheme("system");
    setConfirmOpen(false);
    toast.success("All preferences reset to defaults");
  };

  return (
    <div className="flex flex-col gap-6">
      <SettingsSection title="Application settings" description="Defaults that shape how data is presented.">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Label htmlFor="default-range">Default analytics range</Label>
              <p className="mt-1 text-xs text-muted-foreground">Used when the Analytics page first loads.</p>
            </div>
            <NativeSelect
              id="default-range"
              className="w-44"
              value={app.defaultRange}
              onChange={(event) => {
                const next = ANALYTICS_RANGES.find((option) => option === Number(event.target.value));
                if (!next) return;
                dispatch(appPreferencesUpdated({ defaultRange: next }));
                dispatch(analyticsRangeChanged(next));
                toast.success(`Default range set to ${next} months`);
              }}
            >
              {ANALYTICS_RANGES.map((option) => (
                <option key={option} value={option}>
                  Last {option} months
                </option>
              ))}
            </NativeSelect>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <Label htmlFor="compact-numbers">Compact numbers</Label>
              <p id="compact-numbers-description" className="mt-1 text-xs text-muted-foreground">
                Show large KPI values as {formatCurrency(482_300, { compact: true })} instead of {formatCurrency(482_300)}.
              </p>
            </div>
            <Switch
              id="compact-numbers"
              aria-describedby="compact-numbers-description"
              checked={app.compactNumbers}
              onCheckedChange={(checked) => {
                dispatch(appPreferencesUpdated({ compactNumbers: checked }));
                toast.success(`Compact numbers ${checked ? "on" : "off"}`);
              }}
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Reset preferences"
        description="Restore the default profile, theme, notifications and application settings in this browser."
      >
        <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setConfirmOpen(true)}>
          <RotateCcw />
          Reset all preferences
        </Button>
      </SettingsSection>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset all preferences?</DialogTitle>
            <DialogDescription>
              Your profile details, theme, notification and application settings will return to their defaults. This
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={resetEverything}>
              Reset preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
