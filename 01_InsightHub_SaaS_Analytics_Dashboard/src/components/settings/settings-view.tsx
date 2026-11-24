"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bell, Palette, SlidersHorizontal, UserRound } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppearanceSettings } from "./appearance-settings";
import { ApplicationSettings } from "./application-settings";
import { NotificationSettings } from "./notification-settings";
import { ProfileForm } from "./profile-form";

const TABS = [
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "appearance", label: "Appearance", icon: Palette },
  { value: "notifications", label: "Notifications", icon: Bell },
  { value: "application", label: "Application", icon: SlidersHorizontal },
] as const;

type SettingsTab = (typeof TABS)[number]["value"];

function isSettingsTab(value: string | null): value is SettingsTab {
  return TABS.some((tab) => tab.value === value);
}

export function SettingsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("tab");
  const activeTab: SettingsTab = isSettingsTab(requested) ? requested : "profile";

  return (
    <>
      <PageHeader title="Settings" description="Manage your profile and how InsightHub looks and behaves." />
      <Tabs
        value={activeTab}
        onValueChange={(value) => router.replace(`${pathname}?tab=${value}`, { scroll: false })}
        className="gap-6"
      >
        <TabsList aria-label="Settings sections" className="h-auto max-w-full flex-wrap justify-start">
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="h-8 flex-none">
              <Icon />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="profile">
          <ProfileForm />
        </TabsContent>
        <TabsContent value="appearance">
          <AppearanceSettings />
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationSettings />
        </TabsContent>
        <TabsContent value="application">
          <ApplicationSettings />
        </TabsContent>
      </Tabs>
    </>
  );
}
