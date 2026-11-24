"use client";

import { useTheme } from "next-themes";
import { toast } from "sonner";
import { THEME_OPTIONS } from "@/components/layout/theme-toggle";
import { appPreferencesUpdated } from "@/features/settings/settings-slice";
import type { AppPreferences } from "@/features/settings/schema";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { SettingsSection } from "./form-field";

const DENSITY_OPTIONS: { value: AppPreferences["tableDensity"]; label: string; description: string }[] = [
  { value: "comfortable", label: "Comfortable", description: "More breathing room in tables" },
  { value: "compact", label: "Compact", description: "Fit more rows on screen" },
];

function ThemePreview({ variant }: { variant: "light" | "dark" | "system" }) {
  const swatch = (dark: boolean) => (
    <div className={cn("flex h-full flex-1 gap-1 p-1.5", dark ? "bg-[#14151c]" : "bg-[#f6f6f9]")}>
      <div className={cn("w-1/4 rounded-sm", dark ? "bg-[#22232d]" : "bg-white")} />
      <div className="flex flex-1 flex-col gap-1">
        <div className={cn("h-2 w-2/3 rounded-sm", dark ? "bg-[#2c2d3a]" : "bg-[#e6e6ee]")} />
        <div className={cn("flex-1 rounded-sm", dark ? "bg-[#22232d]" : "bg-white")} />
      </div>
    </div>
  );
  return (
    <div className="flex h-20 overflow-hidden rounded-md border" aria-hidden="true">
      {variant === "system" ? (
        <>
          {swatch(false)}
          {swatch(true)}
        </>
      ) : (
        swatch(variant === "dark")
      )}
    </div>
  );
}

export function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const mounted = useHasMounted();
  const dispatch = useAppDispatch();
  const density = useAppSelector((state) => state.settings.app.tableDensity);

  return (
    <div className="flex flex-col gap-6">
      <SettingsSection title="Theme" description="Choose light or dark mode, or follow your operating system.">
        <fieldset>
          <legend className="sr-only">Theme</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
              const checked = mounted && theme === value;
              return (
                <label
                  key={value}
                  className={cn(
                    "flex cursor-pointer flex-col gap-2 rounded-lg border p-2 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
                    checked ? "border-primary bg-primary/5" : "hover:bg-muted/60",
                  )}
                >
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setTheme(value);
                      toast.success(`${label} theme applied`);
                    }}
                    className="sr-only"
                  />
                  <ThemePreview variant={value} />
                  <span className="flex items-center gap-2 px-1 text-sm font-medium">
                    <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    {label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </SettingsSection>

      <SettingsSection title="Table density" description="Applies to every data table in the dashboard.">
        <fieldset>
          <legend className="sr-only">Table density</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {DENSITY_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
                  density === option.value ? "border-primary bg-primary/5" : "hover:bg-muted/60",
                )}
              >
                <input
                  type="radio"
                  name="density"
                  value={option.value}
                  checked={density === option.value}
                  onChange={() => dispatch(appPreferencesUpdated({ tableDensity: option.value }))}
                  className="mt-0.5 accent-[var(--primary)]"
                />
                <span>
                  <span className="block text-sm font-medium">{option.label}</span>
                  <span className="block text-xs text-muted-foreground">{option.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </SettingsSection>
    </div>
  );
}
